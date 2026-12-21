import type { IAgentPolicy } from '@idl/mcp/shared';
import type { MCPTools } from '@idl/types/mcp';
import type { McpServer } from '@modelcontextprotocol/server';
import { z, type ZodRawShape } from 'zod';

import type {
  IMCPToolListItem,
  IMCPToolScope,
  IRegisteredTool,
  MCPRegistryToolInfo,
  MCPToolCallback,
} from './mcp-server.interface';
import type { MCPToolExecutor } from './mcp-tool-executor.class';

/** Definitions are shared, while each SDK connection gets its own scope. */
export class MCPToolRegistry {
  private readonly tools = new Map<string, IRegisteredTool>();

  constructor(private readonly executor: MCPToolExecutor) {}

  /** Filter both tools/list and tools/call on this stateless SDK server. */
  attach(server: McpServer, resolve: () => IMCPToolScope): void {
    // Only expose permitted tools on this request's SDK server. Pass the
    // resolver along so the executor can check access again after queueing.
    const { policy } = resolve();
    for (const [name, tool] of this.tools) {
      if (policy.mcpTool(name)) {
        tool.attach(server, resolve);
      }
    }
  }

  /** List public metadata without exposing callbacks or schemas. */
  list(policy?: IAgentPolicy): IMCPToolListItem[] {
    // The configuration UI needs the full catalog, including disabled tools.
    return Array.from(this.tools.values())
      .filter(({ info }) => !policy || policy.mcpTool(info.id))
      .map(({ info }) => ({ ...info }));
  }

  /** Register a schema and its matching handler exactly once. */
  register<Tool extends MCPTools, Args extends ZodRawShape>(
    name: Tool,
    info: MCPRegistryToolInfo<Args>,
    handler: MCPToolCallback<Args, Tool>,
  ): void {
    if (this.tools.has(name)) {
      throw new Error(`MCP tool "${name}" is already registered`);
    }

    // Build the schema once. Reject unexpected arguments rather than silently
    // stripping them before the handler sees the request.
    const { inputSchema, ...metadata } = info;
    const schema = z.strictObject(inputSchema);

    // Keep each schema paired with its typed handler, but defer binding the
    // caller's scope and progress channel until a request arrives.
    this.tools.set(name, {
      info: { id: name, ...metadata },
      attach: (server, resolve) => {
        server.registerTool(
          name,
          { ...metadata, inputSchema: schema },
          (params, { mcpReq }) =>
            this.executor.execute(
              name,
              params,
              handler,
              resolve,
              mcpReq.signal,
              // Translate application progress into an SDK notification here
              // so individual tools don't need to know the transport format.
              (progress) =>
                mcpReq.notify({
                  method: 'notifications/message',
                  params: { level: 'info', data: progress },
                }),
            ),
        );
      },
    });
  }
}
