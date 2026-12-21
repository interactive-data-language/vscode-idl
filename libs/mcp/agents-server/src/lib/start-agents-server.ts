import { IDL_AGENT_SERVER } from '@idl/logger';
import { WebSocketToolBridge } from '@idl/mcp/websocket';
import { InitializeTranslation } from '@idl/translation';
import type { IAgentServerConfig } from '@idl/types/agents';
import cors from 'cors';
import express from 'express';
import type { Server } from 'http';

import { AgentManager } from './chat/agent-manager.class';
import { API_DOCS_ROUTE } from './docs/api-routes-config';
import { AssertPortAvailable } from './helpers/assert-port-available';
import { LoadConfigFromEnv } from './helpers/load-config-from-env';
import { UpdateServerConfig } from './helpers/update-server-config';
import {
  CreateStandaloneMCPServer,
  LOG_MANAGER,
} from './mcp/create-standalone-mcp-server';
import { CreateChatRoutes } from './routes/chat.routes';
import { CreateConfigRoutes } from './routes/config.routes';
import { CreateDocsRoutes } from './routes/docs.routes';

/**
 * Result returned by `StartAgentsServer`. Call `stop()` to gracefully shut
 * down the HTTP server, WebSocket bridge, and chat service.
 */
export interface IStartAgentsServerResult {
  /** TCP port the server is listening on. */
  port: number;
  /** Gracefully shut down the server and all associated resources. */
  stop: () => Promise<void>;
}

/**
 * Start the full agents server: Express app with CORS, JSON middleware,
 * MCP routes (IDL language server + tools), and the `/api/chat` routes.
 *
 * This is the single entry point shared by both the Node.js server app and
 * the Electron desktop app.
 */
export async function StartAgentsServer(
  config: IAgentServerConfig,
  configFile?: string,
  idlDirectory?: string,
  alwaysIncludeInstructions: string[] = [],
): Promise<IStartAgentsServerResult> {
  // check the environment for configuration
  LoadConfigFromEnv(config);

  // check if port is open before doing any expensive startup work
  await AssertPortAvailable(config.server.host, config.server.port);

  // start the express app
  const app = express();

  // load translation
  InitializeTranslation(config.server.language);

  // Middleware
  app.use(
    cors({
      origin: true,
      credentials: true,
    }),
  );

  // increase body limit beyond 100kb
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // WebSocket bridge for remote ENVI tool execution, always on
  const websocketBridge = new WebSocketToolBridge();

  // Initialize MCP language server (IDL indexing + MCP tools on this Express app)
  await CreateStandaloneMCPServer(app, config, {
    idlDirectory,
    websocketBridge,
  });

  // apply whitelist/blacklist filters to our registries now that we are booted up
  UpdateServerConfig(config);

  const agents = new AgentManager(config, alwaysIncludeInstructions);

  // Routes
  app.get('/', (_req, res) => {
    res.send({ message: 'Agents API Server' });
  });

  app.use('/api/chat', CreateChatRoutes(agents));
  app.use(
    '/api/config',
    CreateConfigRoutes(config, configFile, (agent) =>
      agents.update({ default: agent }, 'default'),
    ),
  );
  app.use(API_DOCS_ROUTE, CreateDocsRoutes());

  // Error handling middleware
  app.use(
    (
      err: Error,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction,
    ) => {
      LOG_MANAGER.log({
        log: IDL_AGENT_SERVER,
        type: 'error',
        content: ['unhandled error:', err],
      });
      res.status(500).json({
        error: 'Internal server error',
        message: err.message,
      });
    },
  );

  const { host, port } = config.server;

  // Start listening
  const httpServer: Server = await new Promise((resolve, reject) => {
    const s = app.listen(port, host, () => {
      LOG_MANAGER.log({
        log: IDL_AGENT_SERVER,
        type: 'info',
        content: `Server ready at http://${host}:${port}`,
      });
      LOG_MANAGER.log({
        log: IDL_AGENT_SERVER,
        type: 'info',
        content: `Websocket ready at ws://${host}:${port}/ws`,
      });
      resolve(s);
    });

    // covers races where the port is taken after our early check
    s.once('error', reject);
  });

  // Attach WebSocket bridge to the running HTTP server
  websocketBridge.attach(httpServer, '/ws');

  /**
   * Graceful shutdown: close WebSocket bridge, disconnect chat service,
   * then close the HTTP server.
   */
  const stop = async (): Promise<void> => {
    try {
      await websocketBridge.close();
      await agents.disconnect();
    } catch (err) {
      LOG_MANAGER.log({
        log: IDL_AGENT_SERVER,
        type: 'error',
        content: ['Error during shutdown:', err],
      });
    }
    await new Promise<void>((resolve, reject) => {
      httpServer.close((err) => (err ? reject(err) : resolve()));
    });
  };

  return { port, stop };
}
