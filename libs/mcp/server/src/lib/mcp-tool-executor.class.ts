import { ObjectifyError } from '@idl/error-shared';
import { IDL_MCP_LOG, type LogManager } from '@idl/logger';
import { SimplePromiseQueue } from '@idl/shared/extension';
import { IDL_TRANSLATION } from '@idl/translation';
import type {
  IMCPToolProgress,
  MCPToolHTTPResponse,
  MCPToolInvokedCallback,
  MCPTools,
} from '@idl/types/mcp';
import { nanoid } from 'nanoid';
import type { z, ZodRawShape } from 'zod';

import type {
  IMCPToolExecutionContext,
  IMCPToolScope,
  MCPToolCallback,
} from './mcp-server.interface';

/**
 * Serializes shared backend access and correlates backend progress by ID.
 */
export class MCPToolExecutor {
  /** All callers share one queue because they can use the same IDL session. */
  private readonly queue = new SimplePromiseQueue();

  /** Backend progress carries an execution ID, not the original MCP request. */
  private readonly sinks = new Map<
    string,
    IMCPToolExecutionContext['notify']
  >();

  constructor(
    private readonly logger: Pick<LogManager, 'log'>,
    private readonly invoked: MCPToolInvokedCallback<MCPTools>,
  ) {}

  /**
   * Resolve permissions at dispatch, not when a waiting request arrives.
   */
  async execute<Tool extends MCPTools, Args extends ZodRawShape>(
    name: Tool,
    params: z.infer<z.ZodObject<Args>>,
    handler: MCPToolCallback<Args, Tool>,
    resolve: () => IMCPToolScope,
    requestSignal: AbortSignal,
    send: IMCPToolExecutionContext['notify'],
  ): Promise<MCPToolHTTPResponse<MCPTools>> {
    const executionId = nanoid();
    let signal = requestSignal;
    const cleanup = () => this.sinks.delete(executionId);

    // The queue signals completion but does not return the handler's result.
    let result: MCPToolHTTPResponse<MCPTools> | undefined;
    try {
      await this.queue.add(async () => {
        // The caller may have cancelled or lost access while waiting.
        const scope = resolve();
        if (scope.turnSignal) {
          signal = AbortSignal.any([requestSignal, scope.turnSignal]);
        }
        signal.throwIfAborted();
        if (!scope.policy.mcpTool(name)) {
          result = {
            isError: true,
            content: [
              { type: 'text', text: `MCP tool "${name}" is not permitted` },
            ],
          };
          return;
        }

        // Stop forwarding progress immediately on cancellation, even if IDL
        // is still running and we need to keep its place in the queue.
        this.sinks.set(executionId, send);
        signal.addEventListener('abort', cleanup, { once: true });

        this.logger.log({
          log: IDL_MCP_LOG,
          type: 'info',
          content: [`Run MCP tool: "${name}" with ID "${executionId}"`, params],
        });
        await this.invoked(name, params);

        // Cancellation can arrive during the invocation hook or the handler.
        // Don't start cancelled work or report a late result as a success.
        signal.throwIfAborted();
        result = await handler(
          {
            ...scope,
            executionId,
            signal,
            notify: (progress) => this.notify(executionId, progress),
          },
          params,
        );
        signal.throwIfAborted();
      });

      if (result === undefined) {
        throw new Error(`MCP tool "${name}" returned no result`);
      }
      return result;
    } catch (err) {
      // A user cancellation is expected and should not trigger an error alert.
      if (signal.aborted) {
        return {
          isError: true,
          content: [{ type: 'text', text: 'Tool execution cancelled' }],
        };
      }
      this.logger.log({
        log: IDL_MCP_LOG,
        type: 'error',
        content: ['Unknown error while executing tool', err],
        alert: IDL_TRANSLATION.mcp.errors.unknownMCPToolError,
      });
      return {
        isError: true,
        content: [
          {
            type: 'text',
            text: `Unknown error while running tool: ${JSON.stringify(
              ObjectifyError(err as Error),
            )}`,
          },
        ],
      };
    } finally {
      signal.removeEventListener('abort', cleanup);
      cleanup();
    }
  }

  /** Ignore late notifications after cancellation or completion. */
  async notify(id: string, progress: IMCPToolProgress): Promise<void> {
    try {
      await this.sinks.get(id)?.(progress);
    } catch (err) {
      // The transport can close while a progress notification is in flight.
      if (
        err instanceof Error &&
        (err.message === 'Not connected' ||
          err.message.startsWith('No connection established'))
      ) {
        return;
      }
      this.logger.log({
        log: IDL_MCP_LOG,
        type: 'error',
        content: [
          'Error while sending tool notification',
          err,
          { id, progress },
        ],
      });
    }
  }
}
