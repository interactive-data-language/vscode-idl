import { IDL_MCP_LOG, type LogManager } from '@idl/logger';
import { CreateAgentPolicy, type IAgentPolicy } from '@idl/mcp/shared';
import type { IDLIndex } from '@idl/parsing/index';
import { VERSION } from '@idl/shared/extension';
import type {
  IMCPToolProgress,
  MCPSendRequestCallback,
  MCPToolParams,
  MCPToolResponse,
  MCPTools,
  MCPTools_IDL,
} from '@idl/types/mcp';
import { NodeStreamableHTTPServerTransport } from '@modelcontextprotocol/node';
import { McpServer } from '@modelcontextprotocol/server';
import express from 'express';
import { nanoid } from 'nanoid';
import type { ZodRawShape } from 'zod';

import { LOCAL_IPS } from './local-ips.interface';
import {
  type IMCPConnection,
  type IMCPServerOptions,
  type IMCPToolListItem,
  type IMCPToolScope,
  MCP_CONTEXT_HEADER,
  MCP_SCOPED_PATH,
  MCP_SERVER_CONFIG,
  MCP_SERVER_SUPPORTED_PROTOCOL_VERSIONS,
  type MCPRegistryToolInfo,
  type MCPToolCallback,
} from './mcp-server.interface';
import { MCPToolExecutor } from './mcp-tool-executor.class';
import { MCPToolRegistry } from './mcp-tool-registry.class';

/**
 * Unified MCP server class that combines:
 * - HTTP server (Express) management
 * - MCP SDK server + transport lifecycle
 * - Tool registry and registration
 * - Tool execution context tracking and progress
 * - Stateless connections (each request gets its own short-lived SDK McpServer)
 *
 * Uses a singleton pattern accessed via static methods.
 */
export class MCPServer {
  /**
   * Returns the singleton instance. Throws if not started.
   */
  static get instance(): MCPServer {
    if (!MCPServer._instance) {
      throw new Error(
        'MCPServer has not been started. Call MCPServer.start() first.',
      );
    }
    return MCPServer._instance;
  }

  /**
   * Whether the server has been started
   */
  static get isStarted(): boolean {
    return MCPServer._instance !== undefined;
  }

  /** The singleton instance */
  private static _instance: MCPServer | undefined;

  /** Access IDL index */
  idlIndex: IDLIndex;

  /** Log manager */
  logManager: LogManager;

  /** Whether ENVI tool schemas and results omit auxiliary details */
  readonly slimENVIParameters: boolean;

  /** Reference to express */
  private app: express.Application;

  /** Express app that is listening */
  private appInstance?: ReturnType<express.Application['listen']>;

  /** Issued by the host, never populated from HTTP parameters. */
  private readonly bindings = new Map<string, IMCPToolScope>();

  /** Shared queue and active progress routes */
  private readonly executor: MCPToolExecutor;

  /** Callback for error failures */
  private failCallback: (err: any) => void;

  /** Resolve current host settings without storing mutable filters. */
  private readonly getPolicy: () => IAgentPolicy;

  /** Callback for when IDL or ENVI should be invoked */
  private idlExecutionCallback: MCPSendRequestCallback;

  /** Port server runs on */
  private mcpPort: number;

  /** Definitions shared by all stateless requests */
  private readonly registry: MCPToolRegistry;

  /** Whether we are using an externally-provided Express app */
  private usingExternalApp: boolean;

  private constructor(options: IMCPServerOptions) {
    this.getPolicy = options.getPolicy ?? (() => CreateAgentPolicy({}));
    this.logManager = options.logManager;
    this.slimENVIParameters = options.slimENVIParameters ?? true;
    this.idlExecutionCallback = options.idlExecutionCallback;
    this.idlIndex = options.idlIndex;
    this.executor = new MCPToolExecutor(
      this.logManager,
      options.toolInvokedCallback,
    );
    this.registry = new MCPToolRegistry(this.executor);
    this.failCallback = options.failCallback;
    this.mcpPort = options.port ?? MCP_SERVER_CONFIG.PORT;
    this.app = options.app ?? express();
    this.usingExternalApp = !!options.app;

    this.startHttpServer();
  }

  /**
   * Create and start the singleton MCP server
   */
  static start(options: IMCPServerOptions): MCPServer {
    if (MCPServer._instance) {
      return MCPServer._instance;
    }
    MCPServer._instance = new MCPServer(options);
    return MCPServer._instance;
  }

  /**
   * Stop the singleton MCP server and clean up all connections
   */
  static stop(): void {
    if (MCPServer._instance) {
      MCPServer._instance.shutdown();
      MCPServer._instance = undefined;
    }
  }

  /** Bind one immutable policy snapshot to a turn until its owner aborts it. */
  bindTurn(
    session: NonNullable<IMCPToolScope['session']>,
    policy: IAgentPolicy,
    turnSignal: AbortSignal,
  ): string {
    turnSignal.throwIfAborted();
    const key = nanoid();
    this.bindings.set(key, { session, policy, turnSignal });
    turnSignal.addEventListener('abort', () => this.bindings.delete(key), {
      once: true,
    });
    return key;
  }

  /**
   * Lists the registered tools with their ID, title, description, and icons
   */
  listTools(policy?: IAgentPolicy): IMCPToolListItem[] {
    return this.registry.list(policy);
  }

  /**
   * Register a definition for subsequent stateless connections.
   */
  registerTool<Tool extends MCPTools, Args extends ZodRawShape>(
    name: Tool,
    info: MCPRegistryToolInfo<Args>,
    cb: MCPToolCallback<Args, Tool>,
  ) {
    this.registry.register(name, info, cb);
  }

  /**
   * Sends a request run MCP tools that require IDL or ENVI
   */
  async sendIDLRequest<T extends MCPTools_IDL>(
    executionId: string,
    tool: T,
    params: MCPToolParams<T>,
  ): Promise<MCPToolResponse<T>> {
    return this.idlExecutionCallback(executionId, tool, params);
  }

  /**
   * For a given context ID, sends a notification to the agent we are interacting with
   */
  async sendToolExecutionNotification(id: string, progress: IMCPToolProgress) {
    await this.executor.notify(id, progress);
  }

  /**
   * No-op kept for callers that register tools post-startup.
   *
   * In stateless mode there are no persistent connections to notify - every
   * request builds a brand-new McpServer from the current tool registry, so
   * the client always sees up-to-date tools without an explicit notification.
   */
  sendToolListChanged() {
    // intentionally empty
  }

  /**
   * Closes a single-request connection's transport and server
   */
  private closeMCPInstanceAndConnection(conn: IMCPConnection) {
    conn.transport.onerror = undefined;

    try {
      conn.transport.close();
    } catch (_e) {
      // ignore
    }
    try {
      conn.mcpServer.close();
    } catch (_e) {
      // ignore
    }
  }

  /**
   * Create a new McpServer + transport pair for a single request and
   * register permitted tools. Stateless: no session ID, nothing cached.
   */
  private async createMCPInstanceAndConnection(
    resolve: () => IMCPToolScope,
  ): Promise<IMCPConnection> {
    // Create a new SDK McpServer instance
    const mcpServer = new McpServer(
      {
        name: 'IDL for VSCode: MCP Server',
        version: VERSION,
      },
      {
        capabilities: {
          logging: {},
          resources: {},
          tools: {},
        },
        supportedProtocolVersions: MCP_SERVER_SUPPORTED_PROTOCOL_VERSIONS,
      },
    );

    this.registry.attach(mcpServer, resolve);

    // Stateless transport - no session ID tracking across requests
    const transport = new NodeStreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      supportedProtocolVersions: MCP_SERVER_SUPPORTED_PROTOCOL_VERSIONS,
    });

    transport.onerror = (error: Error) => {
      this.logManager.log({
        log: IDL_MCP_LOG,
        type: 'error',
        content: ['MCP transport error:', error],
      });
    };

    // Connect the server to the transport
    await mcpServer.connect(transport);

    return { mcpServer, transport };
  }

  /**
   * Shut down the server
   */
  private shutdown() {
    this.bindings.clear();
    // Close express
    if (this.appInstance) {
      this.appInstance.close();
    }
  }

  /**
   * Start the Express HTTP server with MCP endpoints
   */
  private startHttpServer() {
    /** Localhost restriction middleware */
    const localhostMiddleware = (
      req: express.Request,
      res: express.Response,
      next: express.NextFunction,
    ) => {
      const ip = req.ip || req.socket.remoteAddress || '';

      // debug info for HTTP requests to help track down issues
      this.logManager.log({
        log: IDL_MCP_LOG,
        type: 'debug',
        content: [
          'Incoming MCP request',
          {
            method: req.method,
            endpoint: req.path,
            protocolMethod: req.body?.method,
            requestId: req.body?.id,
            toolName: req.body?.params?.name,
          },
        ],
      });

      const isLocalhost = ip in LOCAL_IPS || ip.startsWith('127.');

      if (!isLocalhost) {
        this.logManager.log({
          log: IDL_MCP_LOG,
          type: 'warn',
          content: `Rejected request from non-localhost IP: ${ip}`,
        });
        res
          .status(403)
          .json('Forbidden: Only localhost connections are allowed');
        return;
      }

      next();
    };

    /**
     * When using an external Express app, create a Router for MCP routes
     * so localhost middleware only applies to MCP endpoints.
     * When standalone, register routes directly on the app.
     */
    const router = this.usingExternalApp ? express.Router() : this.app;

    // Parse MCP JSON-RPC requests before logging or handling the routes.
    if (!this.usingExternalApp) {
      router.use(express.json({ limit: '50mb' }));
      router.use(express.urlencoded({ limit: '50mb', extended: true }));
    }

    // Apply localhost middleware to MCP routes
    router.use(localhostMiddleware);

    /**
     * Stateless handler for MCP requests
     *
     * Creates a new MCP instance and connection for each request
     */
    const handleRequest = async (
      req: express.Request,
      res: express.Response,
      resolve: () => IMCPToolScope,
    ) => {
      /** MCP connection, scoped to this request only */
      const conn = await this.createMCPInstanceAndConnection(resolve);

      // Create interval to keep connection alive during long-running tool executions
      // Sends SSE-style heartbeat messages to prevent timeouts
      const keepAliveInterval = setInterval(() => {
        // Check if the connection is still open using the socket's writable state
        if (!res.writableEnded && !res.writableFinished) {
          res.write(':beat\n\n');
        } else {
          clearInterval(keepAliveInterval);
        }
      }, MCP_SERVER_CONFIG.KEEP_ALIVE_INTERVAL);

      // Tear down the per-request connection once the response is done
      res.on('close', () => {
        clearInterval(keepAliveInterval);
        if (conn) {
          this.closeMCPInstanceAndConnection(conn);
        }
      });

      try {
        // Delegate to the transport to handle the MCP protocol message
        await conn.transport.handleRequest(req, res, req.body);
      } catch (error) {
        this.logManager.log({
          log: IDL_MCP_LOG,
          type: 'error',
          content: ['Error handling MCP request:', error],
        });
        if (!res.headersSent) {
          res.status(500).json({
            jsonrpc: '2.0',
            error: {
              code: -32603,
              message: 'Internal server error',
            },
            id: null,
          });
        }
      }
    };

    router.post('/mcp', (req, res) => {
      // A misrouted scoped request must never inherit standalone permissions.
      if (req.get(MCP_CONTEXT_HEADER) !== undefined) {
        res.sendStatus(403);
        return;
      }
      return handleRequest(req, res, () => ({ policy: this.getPolicy() }));
    });

    router.post(MCP_SCOPED_PATH, (req, res) => {
      const scope = this.bindings.get(req.get(MCP_CONTEXT_HEADER) ?? '');
      if (!scope || scope.turnSignal?.aborted) {
        res.sendStatus(403);
        return;
      }
      return handleRequest(req, res, () => scope);
    });

    router.get(MCP_SCOPED_PATH, (_req, res) => res.sendStatus(405));
    router.delete(MCP_SCOPED_PATH, (_req, res) => res.sendStatus(405));

    // GET /mcp — method not allowed, stateless servers don't support the SSE stream
    router.get('/mcp', async (req: express.Request, res: express.Response) => {
      this.logManager.log({
        log: IDL_MCP_LOG,
        type: 'debug',
        content: 'Received GET MCP request',
      });
      res.writeHead(405).end(
        JSON.stringify({
          jsonrpc: '2.0',
          error: {
            code: -32000,
            message: 'Method not allowed.',
          },
          id: null,
        }),
      );
    });

    // DELETE /mcp — method not allowed, there are no sessions to close
    router.delete(
      '/mcp',
      async (req: express.Request, res: express.Response) => {
        this.logManager.log({
          log: IDL_MCP_LOG,
          type: 'debug',
          content: 'Received DELETE MCP request',
        });
        res.writeHead(405).end(
          JSON.stringify({
            jsonrpc: '2.0',
            error: {
              code: -32000,
              message: 'Method not allowed.',
            },
            id: null,
          }),
        );
      },
    );

    // GET /health-check — simple health check endpoint
    router.get(
      '/health-check',
      async (req: express.Request, res: express.Response) => {
        res.status(200).json({
          message: 'Server is up and running',
        });
      },
    );

    // Mount the router on the external app
    if (this.usingExternalApp) {
      this.app.use(router as express.Router);
      this.logManager.log({
        log: IDL_MCP_LOG,
        type: 'info',
        content: 'MCP routes mounted on external Express app',
      });
    } else {
      try {
        this.logManager.log({
          log: IDL_MCP_LOG,
          type: 'info',
          content: `Attempting to start MCP server on port ${this.mcpPort}`,
        });

        this.appInstance = this.app.listen(this.mcpPort, () => {
          this.logManager.log({
            log: IDL_MCP_LOG,
            type: 'info',
            content: `MCP server successfully started! Available at "http://localhost:${this.mcpPort}"`,
          });
        });

        this.appInstance.on('error', (error: NodeJS.ErrnoException) => {
          if (error.code === 'EADDRINUSE') {
            this.failCallback(error);
          } else {
            this.logManager.log({
              log: IDL_MCP_LOG,
              type: 'error',
              content: ['Failed to start MCP server:', error],
            });
          }
        });
      } catch (error) {
        this.failCallback(error);
      }
    }
  }
}
