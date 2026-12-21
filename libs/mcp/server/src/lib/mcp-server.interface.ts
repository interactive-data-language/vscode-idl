import type { LogManager } from '@idl/logger';
import type { IAgentPolicy } from '@idl/mcp/shared';
import type { IDLIndex } from '@idl/parsing/index';
import type {
  IMCPToolProgress,
  MCPSendRequestCallback,
  MCPToolHTTPResponse,
  MCPToolInvokedCallback,
  MCPTools,
} from '@idl/types/mcp';
import type { NodeStreamableHTTPServerTransport } from '@modelcontextprotocol/node';
import {
  type Icon,
  type McpServer,
  SUPPORTED_PROTOCOL_VERSIONS,
} from '@modelcontextprotocol/server';
import type { Application } from 'express';
import type { z, ZodRawShape } from 'zod';

/**
 * Supported protocol versions for MCP server including the modern 2026-07-28 version
 * and all legacy protocol versions.
 */
export const MCP_SERVER_SUPPORTED_PROTOCOL_VERSIONS: string[] = [
  '2026-07-28',
  ...SUPPORTED_PROTOCOL_VERSIONS,
];

/** Identity and permissions resolved by the host, never from tool parameters. */
export interface IMCPToolScope {
  /** Settings applicable to this invocation */
  readonly policy: IAgentPolicy;
  /** Standalone clients have no chat session. */
  readonly session?: {
    readonly agentId: string;
    readonly sessionId: string;
  };
  /** Revoked when the owning turn ends, including while a call is queued. */
  readonly turnSignal?: AbortSignal;
}

/** Internal HTTP transport for chat turns, separate from standalone MCP. */
export const MCP_SCOPED_PATH = '/mcp/scoped';
export const MCP_CONTEXT_HEADER = 'X-Agent-Context';

/** Application context for a single tool call. */
export interface IMCPToolExecutionContext extends IMCPToolScope {
  /** Correlation ID for backend requests */
  readonly executionId: string;
  /** Send progress to the originating caller */
  readonly notify: (progress: IMCPToolProgress) => Promise<void>;
  /** Cancellation of this call only */
  readonly signal: AbortSignal;
}

/** The SDK validates arguments before dispatching a tool. */
export type MCPToolCallback<Args extends ZodRawShape, Tool extends MCPTools> = (
  context: IMCPToolExecutionContext,
  args: z.infer<z.ZodObject<Args>>,
) => MCPToolHTTPResponse<Tool> | Promise<MCPToolHTTPResponse<Tool>>;

/**
 * Parameters for registering a new tool
 *
 * Any changes to this should be reflected in IMCPToolListItem in: libs\types\chat\src\lib\chat-lists.interface.ts
 */
export type MCPRegistryToolInfo<Args extends ZodRawShape> = {
  title: string;
  description: string;
  inputSchema: Args;
  icons?: Icon[];
};

/**
 * Public details for a registered tool (no callbacks or schemas)
 *
 * Any changes to this should be reflected in IMCPToolListItem in: libs\types\chat\src\lib\chat-lists.interface.ts
 */
export interface IMCPToolListItem {
  /** Full description */
  description: string;
  /** Optional icons */
  icons?: Icon[];
  /** Tool ID (the name it is registered with) */
  id: string;
  /** Display title */
  title: string;
}

/**
 * Options for starting the MCPServer
 */
export interface IMCPServerOptions {
  /** Optional external Express app to mount MCP routes on (skips creating a standalone server) */
  app?: Application;
  /** Callback when the server encounters a fatal error */
  failCallback: (err: any) => void;
  /** Resolve the current host policy for standalone requests. */
  getPolicy?: () => IAgentPolicy;
  /** Callback when an MCP tool runs that requires communication with IDL or ENVI */
  idlExecutionCallback: MCPSendRequestCallback;
  /** Reference to the IDL index which does parsing */
  idlIndex: IDLIndex;
  /** Log manager instance */
  logManager: LogManager;
  /** Port to listen on */
  port?: number;
  /** Omit auxiliary ENVI details from tool schemas and results. Defaults to true. */
  slimENVIParameters?: boolean;
  /** Callback when a tool is invoked */
  toolInvokedCallback: MCPToolInvokedCallback<MCPTools>;
}

/**
 * Entry stored in the tool registry for each registered tool
 */
export interface IRegisteredTool {
  /** Capture the schema and matching callback together. */
  attach: (server: McpServer, resolve: () => IMCPToolScope) => void;
  /** Public catalog entry */
  info: IMCPToolListItem;
}

/**
 * A single-request MCP connection (one SDK McpServer + transport pair),
 * built and torn down per request in stateless mode
 */
export interface IMCPConnection {
  /** The SDK McpServer instance serving this request */
  mcpServer: McpServer;
  /** The HTTP transport bound to the SDK server */
  transport: NodeStreamableHTTPServerTransport;
}

// /**
//  * Icons for IDL tools
//  *
//  * VS Code doesn't seem to support this
//  */
// export const MCP_IDL_ICONS: Icon[] = [
//   {
//     src: `data:image/svg+xml;base64,${readFileSync(GetExtensionPath('resources/images/dark/idlicon-color.svg'), 'base64')}`,
//     mimeType: 'image/svg+xml',
//     theme: 'dark',
//   },
//   {
//     src: `data:image/svg+xml;base64,${readFileSync(GetExtensionPath('resources/images/light/idlicon-color.svg'), 'base64')}`,
//     mimeType: 'image/svg+xml',
//     theme: 'light',
//   },
// ];

// /**
//  * Icons for ENVI tools
//  *
//  * VS Code doesn't seem to support this
//  */
// export const MCP_ENVI_ICONS: Icon[] = [
//   {
//     src: `data:image/svg+xml;base64,${readFileSync(GetExtensionPath('resources/images/dark/enviicon-color.svg'), 'base64')}`,
//     mimeType: 'image/svg+xml',
//     theme: 'dark',
//   },
//   {
//     src: `data:image/svg+xml;base64,${readFileSync(GetExtensionPath('resources/images/light/enviicon-color.svg'), 'base64')}`,
//     mimeType: 'image/svg+xml',
//     theme: 'light',
//   },
// ];

/**
 * Default port for our docs server
 */
export const MCP_SERVER_CONFIG = {
  /** Port for the MCP HTTP server */
  PORT: 4142,
  /** Milliseconds to keep connections alive */
  KEEP_ALIVE_INTERVAL: 30000,
};
