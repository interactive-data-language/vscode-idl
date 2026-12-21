import {
  approveAll,
  CopilotClient,
  type CopilotSession,
  type ResumeSessionConfig,
  RuntimeConnection,
  type SessionConfig,
  type SessionEvent,
} from '@github/copilot-sdk';
import { USER_AGENTS_FOLDER } from '@idl/idl/files';
import {
  MCP_CONTEXT_HEADER,
  MCP_SCOPED_PATH,
  MCPServer,
} from '@idl/mcp/server';
import type { IAgentServerConfig } from '@idl/types/agents';
import type { TodoItem } from '@idl/types/chat';
import { join } from 'path';

import { GetCopilotExecutable } from '../../helpers/get-copilot-executable';
import { GetToolDisplayName } from '../../helpers/get-tool-display-name';
import type { AgentEvent, AgentRunRequest } from '../agent-runner.interface';
import type { Chat } from '../chat.class';
import {
  COPILOT_SESSION_CACHE_CONFIG,
  IDL_MCP_NAME,
  type ISessionCacheEntry,
} from './copilot-chat-framework.interface';
import { LogCopilotToolCall } from './log-copilot-tool-call';
import { RegisterMCPTool_LoadToolset } from './mcp-tools/register-mcp-tool-load-toolset';
import {
  RegisterMCPToolsForToDos,
  TODO_TOOL_NAMES,
} from './mcp-tools/register-mcp-tools-for-todos';
import { CopilotMCPToolsets } from './mcp-toolsets.class';
import { MCP_TOOLSET_INSTRUCTIONS } from './mcp-toolsets.interface';

/**
 * Client name reported to the Copilot runtime in the User-Agent header.
 */
const DEFAULT_CLIENT_NAME = 'idl-chat-agent';

/** Reserved for persisted agent conversations, never accepted from clients. */
const SESSION_PREFIX = 'idl-agent-';

/** Encode both components without case, path separator or delimiter collisions. */
function GetSessionId(agentId: string, sessionId: string): string {
  if (
    typeof sessionId !== 'string' ||
    !sessionId ||
    sessionId.toLowerCase().startsWith(SESSION_PREFIX) ||
    /[/\\\0]/.test(sessionId) ||
    sessionId === '.' ||
    sessionId === '..'
  ) {
    throw new Error('Invalid or reserved conversation ID.');
  }
  // Migration assigns the old single agent this stable ID, not a moving alias.
  if (agentId === 'default') {
    return sessionId;
  }
  const pair = JSON.stringify([agentId, sessionId]);
  return SESSION_PREFIX + Buffer.from(pair).toString('hex');
}

/**
 * Timeout for tool connection and how long tools can run
 */
const TIMEOUT = 60 * 60 * 1000; // 1 hour

/**
 * Streaming chat completion service backed by the GitHub Copilot SDK.
 *
 * Sessions persist on disk by agent and conversation, so turns resume without replaying
 * history through the agent loop. Tools come from the co-hosted local MCP
 * server plus a small set of internal to-do tools that mutate per-request
 * state.
 */
export class CopilotChatFramework {
  /** Reserve the conversation before the first await, including session setup. */
  private readonly activeTurns = new Map<string, AbortController>();
  private readonly client: CopilotClient;
  private clientStarted: Promise<void> | undefined;
  private readonly config: IAgentServerConfig;
  private disconnected = false;
  /** A settings edit can change the configured port before the host restarts. */
  private readonly mcpUrl: string;
  private parent: Chat;
  /** Live sessions keyed by frontend `sessionId`, reused across turns instead of being disconnected after every message. */
  private readonly sessionCache = new Map<string, ISessionCacheEntry>();
  private sessionCleanupInterval: ReturnType<typeof setInterval> | undefined;

  constructor(parent: Chat, config: IAgentServerConfig) {
    this.parent = parent;
    this.config = config;
    this.mcpUrl = `http://localhost:${config.server.port}${MCP_SCOPED_PATH}`;

    // create client
    this.client = new CopilotClient({
      /**
       * Root folder for things related to chats to live
       */
      // Keep legacy SDK short-ID lookups out of the named session namespace.
      baseDirectory: join(
        USER_AGENTS_FOLDER,
        parent.agentId === 'default' ? '.copilot' : '.copilot-agents',
      ),
      logLevel: 'error',
      // `empty` mode disables all Copilot CLI ambient tools (git, curl, etc.)
      // so only the tools explicitly registered via `availableTools` on each
      // session are exposed to the model. Required for server-based usage.
      // `empty` mode requires an explicit baseDirectory for session persistence.
      mode: 'empty',

      /**
       * Manually spawn the copilot exe through stdio
       *
       * This is because we have issues running natively through electron and
       * can't use in-process like we can in dev mode or standalone electron
       *
       * We also have webpack configured to exclude the copilot and koffi binary
       * libraries for us
       */
      connection: RuntimeConnection.forStdio({
        path: GetCopilotExecutable(),
        args: [],
      }),

      ...(this.config.agent.llm.model === 'copilot'
        ? { gitHubToken: this.config.agent.llm.config.gitHubToken }
        : {}),

      // no-op
      // eslint-disable-next-line @typescript-eslint/no-empty-function
      onGitHubTelemetry: () => {},
    });
  }

  /** Invalidate the current policy revision without waiting for SDK interrupts. */
  cancelActiveTurns(): void {
    for (const id of this.activeTurns.keys()) {
      void this.cancelSession(id);
    }
  }

  /**
   * Interrupts the in-flight turn for a cached session, if any, without
   * disconnecting the session — a follow-up message can still resume it.
   */
  async cancelSession(sessionId: string): Promise<void> {
    const turn = this.activeTurns.get(sessionId);
    if (!turn || turn.signal.aborted) {
      return;
    }
    turn.abort();
    const entry = this.sessionCache.get(sessionId);
    if (entry === undefined) {
      return;
    }
    try {
      await entry.session.rpc.interruptMainTurn({});
    } catch (err) {
      console.error('[CopilotChatService] Error interrupting turn:', err);
    }
  }

  /**
   * Stop the underlying Copilot SDK client. Idempotent.
   */
  async disconnect(): Promise<void> {
    this.disconnected = true;
    for (const turn of this.activeTurns.values()) {
      turn.abort();
    }
    if (this.clientStarted === undefined) {
      return;
    }
    if (this.sessionCleanupInterval !== undefined) {
      clearInterval(this.sessionCleanupInterval);
      this.sessionCleanupInterval = undefined;
    }
    await Promise.allSettled(
      Array.from(this.sessionCache.keys()).map((sessionId) =>
        this.disconnectSession(sessionId),
      ),
    );
    try {
      await this.clientStarted;
      await this.client.stop();
    } catch (err) {
      console.error('[CopilotChatService] Error during shutdown:', err);
    } finally {
      this.clientStarted = undefined;
    }
  }

  /**
   * Stream a chat completion using the Copilot SDK.
   *
   * Translate SDK events into transport-independent turn events.
   */
  async *streamChatCompletion<Extra extends { type: string } = never>(
    request: AgentRunRequest,
    connection?: AbortSignal,
    onStart?: (publish: (event: Extra) => void) => void,
  ): AsyncIterable<AgentEvent | Extra> {
    const { sessionId } = request;
    if (this.disconnected || this.activeTurns.has(sessionId)) {
      yield {
        type: 'error',
        error: this.disconnected
          ? 'Chat is disconnected.'
          : 'A turn is already active for this conversation.',
      };
      return;
    }
    const turn = new AbortController();
    this.activeTurns.set(sessionId, turn);
    let binding: string | undefined;
    const redact = (message: string) =>
      binding ? message.split(binding).join('[redacted]') : message;
    const onClose = () => void this.cancelSession(sessionId);
    connection?.addEventListener('abort', onClose, { once: true });

    /** Active session for this request, reused across turns via the cache. */
    let session: CopilotSession | undefined;
    /** Unsubscribes the event handler registered below, called in finally. */
    let unsubscribe: (() => void) | undefined;

    try {
      const sdkId = GetSessionId(this.parent.agentId, sessionId);
      if (connection?.aborted) {
        turn.abort();
      }
      turn.signal.throwIfAborted();
      await this.ensureClientStarted();
      turn.signal.throwIfAborted();

      // Per-request to-do list, mutated in place by the todo tools.
      const todos = request.currentTodos?.map((todo) => ({ ...todo })) ?? [];

      binding = MCPServer.instance.bindTurn(
        { agentId: this.parent.agentId, sessionId },
        this.parent.policy,
        turn.signal,
      );
      session = await this.getOrCreateSession(
        sdkId,
        request,
        todos,
        turn.signal,
        binding,
      );
      turn.signal.throwIfAborted();

      /** Buffered event queue feeding the async iterator. */
      const queue: (AgentEvent | Extra | null)[] = [];
      let resolveNext: (() => void) | undefined;

      const enqueue = (chunk: AgentEvent | Extra | null) => {
        queue.push(chunk);
        if (resolveNext !== undefined) {
          const fn = resolveNext;
          resolveNext = undefined;
          fn();
        }
      };

      /** Map of in-flight tool call id -> tool name (start-event names are authoritative). */
      const toolNameById = new Map<string, string>();

      /** Tool call id -> display name resolved when the tool started */
      const toolDisplayById = new Map<string, string>();

      /** Event id -> tool call id, used to resolve what an intent's parentId points at */
      const toolCallByEventId = new Map<string, string>();

      /** Step (assistant turn) that is currently running */
      let currentStepId: string | undefined;

      /** Whether the running step has started any tool */
      let stepHasTools = false;

      /** Reasoning block that has received deltas but has not been closed */
      let openReasoning: { id: string; lastTimestamp: number } | undefined;

      /**
       * Close the open reasoning block, timestamped at its last delta.
       *
       * assistant.reasoning arrives after the model call finishes, so it can't
       * be used to measure how long thinking took.
       */
      const closeReasoning = () => {
        if (openReasoning === undefined) {
          return;
        }
        enqueue({
          content: '',
          done: true,
          stepId: currentStepId,
          thinkingId: openReasoning.id,
          timestamp: openReasoning.lastTimestamp,
          type: 'thinking_chunk',
        });
        openReasoning = undefined;
      };

      /** Display name for a tool, preferring our lookup over the SDK's title */
      const getToolDisplay = (toolName: string, toolTitle?: string) => {
        const stripped = IDL_MCP_NAME
          ? toolName.replace(`${IDL_MCP_NAME}-`, '')
          : toolName;
        const display = GetToolDisplayName(stripped);
        return display === stripped && toolTitle ? toolTitle : display;
      };

      // An interrupt can finish without an SDK abort event, e.g. on shutdown.
      const cancelled = () => enqueue({ type: 'cancelled' });
      turn.signal.addEventListener('abort', cancelled, { once: true });
      const finish = () => {
        turn.signal.removeEventListener('abort', cancelled);
        turn.abort();
        enqueue(null);
      };
      unsubscribe = session.on((event: SessionEvent) => {
        // TraceCopilotEvent(event);
        const timestamp = Date.parse(event.timestamp);
        switch (event.type) {
          /**
           * When we cancel/abort the request
           */
          case 'abort': {
            // User-requested interruption via interruptMainTurn(); keep the
            // session alive, just end this turn's stream.
            closeReasoning();
            turn.abort();
            break;
          }

          /**
           * Summarize an action that the agent did
           *
           * We don't get this with our own API keys, but placed in here
           * if there's a way to plug in or replicate
           *
           * You see this in GitHub Copilot chat when it tells you what
           * it did for a tool call or a chunk of thinking
           */
          case 'assistant.intent': {
            enqueue({
              intent: event.data.intent,
              stepId: currentStepId,
              timestamp,
              toolCallId: event.parentId
                ? toolCallByEventId.get(event.parentId)
                : undefined,
              type: 'intent',
            });
            break;
          }

          /**
           * Normal text is finished
           */
          case 'assistant.message': {
            closeReasoning();
            if (currentStepId !== undefined) {
              enqueue({
                isFinal: (event.data.toolRequests?.length || 0) === 0,
                messageId: event.data.messageId,
                stepId: currentStepId,
                timestamp,
                type: 'message_end',
              });
            }
            break;
          }

          /**
           * A chunk of a normal message
           */
          case 'assistant.message_delta': {
            closeReasoning();
            const delta = event.data.deltaContent;
            if (typeof delta === 'string' && delta.length > 0) {
              enqueue({
                content: delta,
                messageId: event.data.messageId,
                stepId: currentStepId,
                timestamp,
                type: 'text_chunk',
              });
            }
            break;
          }

          /**
           * Start sending normal text
           */
          case 'assistant.message_start': {
            closeReasoning();
            if (currentStepId !== undefined) {
              enqueue({
                isFinal: event.data.phase === 'final_answer',
                messageId: event.data.messageId,
                stepId: currentStepId,
                timestamp,
                type: 'message_start',
              });
            }
            break;
          }

          /**
           * Finished reasoning
           */
          case 'assistant.reasoning': {
            // arrives after the model call, so only close if deltas never did
            if (openReasoning?.id === event.data.reasoningId) {
              closeReasoning();
            }
            break;
          }

          /**
           * A chunk of reasoning text
           */
          case 'assistant.reasoning_delta': {
            openReasoning = {
              id: event.data.reasoningId,
              lastTimestamp: timestamp,
            };
            enqueue({
              content: event.data.deltaContent,
              done: false,
              stepId: currentStepId,
              thinkingId: event.data.reasoningId,
              timestamp,
              type: 'thinking_chunk',
            });
            break;
          }

          /**
           * Delta for tools running (not used, jut closes reasoning loops)
           */
          case 'assistant.tool_call_delta': {
            closeReasoning();
            break;
          }

          /**
           * Agent finishes a chunk of work
           */
          case 'assistant.turn_end': {
            closeReasoning();
            enqueue({
              hasToolCalls: stepHasTools,
              stepId: event.data.turnId,
              timestamp,
              type: 'step_end',
            });
            break;
          }

          /**
           * Agent starts a chunk of work
           */
          case 'assistant.turn_start': {
            currentStepId = event.data.turnId;
            stepHasTools = false;
            enqueue({
              agentId: event.agentId,
              model: event.data.model,
              stepId: event.data.turnId,
              timestamp,
              type: 'step_start',
            });
            break;
          }

          /**
           * Error in the session should result in an error/stoppage
           * for our turn
           */
          case 'session.error': {
            closeReasoning();
            enqueue({ type: 'error', error: redact(event.data.message) });
            finish();
            void this.disconnectSession(request.sessionId);
            break;
          }

          /**
           * We are ready for user input
           */
          case 'session.idle': {
            finish();
            break;
          }

          /**
           * Stats on the session for token usage
           */
          case 'session.usage_info': {
            enqueue({
              conversationTokens: event.data.conversationTokens,
              currentTokens: event.data.currentTokens,
              systemTokens: event.data.systemTokens,
              tokenLimit: event.data.tokenLimit,
              toolDefinitionsTokens: event.data.toolDefinitionsTokens,
              type: 'token_usage',
            });
            break;
          }

          /**
           * A tool has finished running
           */
          case 'tool.execution_complete': {
            const { toolCallId, success } = event.data;
            const toolName =
              toolNameById.get(toolCallId) ||
              event.data.toolDescription?.name ||
              '';
            toolNameById.delete(toolCallId);
            toolCallByEventId.set(event.id, toolCallId);

            const toolDisplay =
              toolDisplayById.get(toolCallId) || getToolDisplay(toolName);
            toolDisplayById.delete(toolCallId);

            switch (true) {
              /**
               * Special todo update message
               */
              case TODO_TOOL_NAMES.has(toolName):
                enqueue({
                  type: 'todo_update',
                  todos: todos.map((todo) => ({ ...todo })),
                });
                break;
              /**
               * Tool success
               */
              case success:
                enqueue({
                  stepId: currentStepId,
                  timestamp,
                  toolCallId,
                  toolError: false,
                  toolName: toolDisplay,
                  toolOutput: event.data.result?.content || '',
                  type: 'tool_result',
                });
                break;
              /**
               * Tool failure
               */
              default:
                enqueue({
                  stepId: currentStepId,
                  timestamp,
                  toolCallId,
                  toolError: true,
                  toolName: toolDisplay,
                  toolOutput:
                    event.data.error?.message || 'Tool execution failed',
                  type: 'tool_result',
                });
                break;
            }
            break;
          }

          /**
           * We started running a tool
           */
          case 'tool.execution_start': {
            const { toolCallId, toolName } = event.data;
            LogCopilotToolCall(toolName);
            closeReasoning();
            stepHasTools = true;
            toolNameById.set(toolCallId, toolName);
            toolCallByEventId.set(event.id, toolCallId);

            // send to the front-end when it is not a ToDo tool
            if (!TODO_TOOL_NAMES.has(toolName)) {
              const toolDisplay = getToolDisplay(
                toolName,
                event.data.toolTitle,
              );
              toolDisplayById.set(toolCallId, toolDisplay);
              enqueue({
                stepId: currentStepId,
                timestamp,
                toolArgs: (event.data.arguments || {}) as Record<
                  string,
                  unknown
                >,
                toolCallId,
                toolName: toolDisplay,
                type: 'tool_call',
              });
            }
            break;
          }
          default:
            break;
        }
      });

      // Let the adapter publish alongside SDK events without delaying send or completion.
      onStart?.((event) => {
        if (!turn.signal.aborted) {
          enqueue(event);
        }
      });

      // Fire the message but do not await — the event stream drives the iterator.
      const turnHeaders = this.parent.getTurnHeaders(request.requestHeaders);
      const sendPromise = session
        .send({
          prompt: request.message,
          ...(Object.keys(turnHeaders).length > 0
            ? { requestHeaders: turnHeaders }
            : {}),
        })
        .catch((err: unknown) => {
          enqueue({
            error:
              err instanceof Error
                ? redact(err.message)
                : 'Failed to send message',
            type: 'error',
          });
          finish();
        });

      // Drain the queue until a terminator (null) is encountered.
      drain: while (true) {
        if (queue.length === 0) {
          await new Promise<void>((resolve) => {
            resolveNext = resolve;
          });
        }

        // get next message
        const next = queue.shift();

        // skip if undefined
        if (next === undefined) continue;

        // null is the exit key
        if (next === null) break drain;

        // send value
        yield next;

        // check for exit
        if (next.type === 'error' || next.type === 'cancelled') {
          return;
        }
      }

      await sendPromise;
      yield { type: 'done' };
    } catch (error) {
      if (turn.signal.aborted) {
        yield { type: 'cancelled' };
        return;
      }
      turn.abort();
      const message =
        error instanceof Error
          ? redact(error.message)
          : 'Unknown error occurred';
      console.error('[CopilotChatService] Chat completion error:', message);
      yield { error: message, type: 'error' };
    } finally {
      connection?.removeEventListener('abort', onClose);
      turn.abort();
      this.activeTurns.delete(sessionId);
      unsubscribe?.();
    }
  }

  /**
   * Build the shared session configuration used for both resume and create.
   * Excludes the create-only `sessionId` field.
   */
  private buildSessionConfig(
    request: AgentRunRequest,
    todos: TodoItem[],
    toolsets: CopilotMCPToolsets,
    signal: AbortSignal,
    binding: string,
  ): ResumeSessionConfig {
    const tools = [
      ...RegisterMCPToolsForToDos(todos),
      RegisterMCPTool_LoadToolset(toolsets, async (availableTools) => {
        signal.throwIfAborted();
        const entry = this.sessionCache.get(request.sessionId);
        if (entry === undefined) {
          throw new Error('The chat session is no longer connected.');
        }
        await entry.session.rpc.options.update({ availableTools });
      }),
    ];

    const sessionConfig: ResumeSessionConfig = {
      availableTools: toolsets.getAvailableTools(),
      clientName: DEFAULT_CLIENT_NAME,
      enableSessionTelemetry: false, // make sure telemetry is always off
      // allow reading large files by default
      largeOutput: {
        enabled: false,
      },
      mcpServers: {
        [IDL_MCP_NAME]: {
          type: 'http',
          url: this.mcpUrl,
          headers: { [MCP_CONTEXT_HEADER]: binding },
          tools: this.parent.getAllowedTools(),
          timeout: TIMEOUT,
        },
      },
      model: request.model,

      onPermissionRequest: approveAll,

      reasoningSummary: this.config.agent.reasoning.summary,
      reasoningEffort: this.config.agent.reasoning.effort,

      streaming: true,
      systemMessage: {
        content: this.parent.formatToDoList(todos),
        mode: 'customize',
        sections: {
          custom_instructions: {
            action: 'append',
            content: this.parent.getSystemInstructions(
              request.instructions,
              MCP_TOOLSET_INSTRUCTIONS,
            ),
          },
        },
      },
      memory: {
        enabled: false,
      },
      tools,
    };

    // set the model for the session
    this.setModelProvider(sessionConfig);

    return sessionConfig;
  }

  /**
   * Periodically checks for idle sessions and disconnects/evicts them
   */
  private cleanupUnusedSessions() {
    this.sessionCleanupInterval = setInterval(() => {
      const now = Date.now();
      for (const [sessionId, entry] of this.sessionCache.entries()) {
        const idle = now - entry.lastActivity;
        if (
          !this.activeTurns.has(sessionId) &&
          idle >= COPILOT_SESSION_CACHE_CONFIG.SESSION_IDLE_TIMEOUT
        ) {
          this.disconnectSession(sessionId);
        }
      }
    }, COPILOT_SESSION_CACHE_CONFIG.SESSION_CLEANUP_INTERVAL);
  }

  /**
   * Disconnects and removes a cached session, if present. Safe to call
   * repeatedly or for a session that isn't cached.
   */
  private async disconnectSession(sessionId: string): Promise<void> {
    const entry = this.sessionCache.get(sessionId);
    if (entry === undefined) {
      return;
    }
    this.sessionCache.delete(sessionId);
    try {
      await entry.session.disconnect();
    } catch (err) {
      console.error(
        `[CopilotChatService] Error disconnecting session "${sessionId}":`,
        err,
      );
    }
  }

  /**
   * Lazily start the Copilot SDK client on first use and cache the start
   * promise so subsequent calls reuse the same connection.
   */
  private async ensureClientStarted(): Promise<void> {
    if (this.clientStarted === undefined) {
      this.clientStarted = this.client.start();
      this.cleanupUnusedSessions();
    }
    await this.clientStarted;
  }

  /**
   * Resume the session by id, falling back to creating a new one when it
   * doesn't exist on disk yet.
   */
  private async getOrCreateSession(
    sdkId: string,
    request: AgentRunRequest,
    todos: TodoItem[],
    signal: AbortSignal,
    binding: string,
  ): Promise<CopilotSession> {
    const cached = this.sessionCache.get(request.sessionId);
    const toolsets =
      cached?.toolsets ?? new CopilotMCPToolsets(this.parent.getAllowedTools());
    const baseConfig = this.buildSessionConfig(
      request,
      todos,
      toolsets,
      signal,
      binding,
    );

    let session: CopilotSession;
    let resumed = false;
    try {
      session = await this.client.resumeSession(sdkId, baseConfig);
      resumed = true;
    } catch {
      // Session does not exist yet — create it with the same id.
      signal.throwIfAborted();
      const createConfig: SessionConfig = {
        sessionId: sdkId,
        ...baseConfig,
      };
      session = await this.client.createSession(createConfig);
    }

    if (signal.aborted) {
      this.sessionCache.delete(request.sessionId);
      await session.disconnect();
      signal.throwIfAborted();
    }

    // save to recent cache
    this.sessionCache.set(request.sessionId, {
      session,
      lastActivity: Date.now(),
      toolsets,
    });

    if (resumed && cached === undefined) {
      try {
        toolsets.restore(await session.getEvents());
        await session.rpc.options.update({
          availableTools: toolsets.getAvailableTools(),
        });
      } catch (error) {
        await this.disconnectSession(request.sessionId);
        throw error;
      }
    }

    return session;
  }

  /**
   * Set the model provider configuration
   */
  private setModelProvider(sessionConfig: ResumeSessionConfig) {
    switch (this.config.agent.llm.model) {
      case 'copilot':
        // do nothing, should be set when creating session
        break;
      case 'ollama':
        sessionConfig.provider = {
          baseUrl: `${this.config.agent.llm.config.url}/v1`,
          type: 'openai',
          maxPromptTokens: this.config.agent.llm.config.maxPromptTokens,
          maxOutputTokens: this.config.agent.llm.config.maxOutputTokens,
          headers: this.config.agent.llm.config.headers,
        };
        break;
      case 'openai':
        sessionConfig.provider = {
          apiKey: this.config.agent.llm.config.apiKey,
          baseUrl: 'https://api.openai.com/v1',
          headers: this.config.agent.llm.config.headers,
          type: 'openai',
          // reasoning summaries are only exposed over the Responses API
          wireApi: 'responses',
        };
        break;
      default:
        break;
    }
  }
}
