import { IDL_AGENT_SERVER } from '@idl/logger';
import { CreateAgentPolicy, type IAgentPolicy } from '@idl/mcp/shared';
import type { IAgentServerConfig } from '@idl/types/agents';
import type {
  AvailableModel,
  ChatInstructionsResponse,
  ChatInstructionType,
  ChatMessageRequest,
  ChatStreamChunk,
  ChatStreamChunk_Title,
  ExamplePrompt,
  TodoItem,
} from '@idl/types/chat';
import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';
import OpenAI from 'openai';

import { EXAMPLE_PROMPTS } from '../helpers/example-prompts.interface';
import {
  LOG_MANAGER,
  MCP_INSTRUCTION_REGISTRY,
} from '../mcp/create-standalone-mcp-server';
import type {
  AgentEvent,
  AgentRunRequest,
  IAgentRunner,
} from './agent-runner.interface';
import { CopilotChatFramework } from './copilot/copilot-chat-framework.class';

/**
 * Chat service for one agent revision and its conversations.
 */
export class Chat implements IAgentRunner {
  /** The same revision governs instructions, SDK tool filters and MCP calls. */
  readonly policy: IAgentPolicy;

  /** Host-selected instruction IDs, separate from user-editable config. */
  private readonly alwaysIncludeInstructions: ChatInstructionType[];

  /**
   * Config for chat
   */
  private config: IAgentServerConfig;

  /**
   * Chat engine
   */
  private readonly framework: CopilotChatFramework;

  constructor(
    config: IAgentServerConfig,
    alwaysIncludeInstructions: ChatInstructionType[] = [],
    readonly agentId = 'default',
  ) {
    this.config = config;
    this.policy = CreateAgentPolicy(config.agent.mcp);
    this.alwaysIncludeInstructions = [
      ...new Set(alwaysIncludeInstructions.map((id) => id.toLowerCase())),
    ];

    this.framework = new CopilotChatFramework(this, config);
  }

  /** Cancel only a conversation belonging to this runner. */
  async cancel(sessionId: string): Promise<void> {
    await this.framework.cancelSession(sessionId);
  }

  /** Revoke the bindings issued under the previous agent settings. */
  cancelActiveTurns(): void {
    this.framework.cancelActiveTurns();
  }

  /**
   * Interrupts the in-flight turn for a session, if any, without ending the
   * underlying conversation/session.
   */
  async cancelSession(sessionId: string): Promise<void> {
    return this.cancel(sessionId);
  }

  /**
   * Gets ID for default model
   */
  async defaultModelID(): Promise<string> {
    switch (true) {
      /**
       * Ollama
       */
      case this.config.agent.llm.model === 'ollama': {
        return this.config.agent.llm.config.defaultModel;
      }

      /**
       * OpenAI
       */
      case this.config.agent.llm.model === 'openai': {
        return this.config.agent.llm.config.defaultModel;
      }
      default:
        throw new Error(
          `Unknown model provider: ${this.config.agent.llm.model}`,
        );
        break;
    }
  }

  async disconnect(): Promise<void> {
    return this.framework.disconnect();
  }

  /**
   * Format to-do messages
   */
  formatToDoList(todos: TodoItem[]): string {
    // check if no messages
    if (todos.length === 0) {
      return '';
    }

    const doneCount = todos.filter((t) => t.status === 'done').length;
    const total = todos.length;
    const statusSymbol: Record<TodoItem['status'], string> = {
      done: '[x]',
      'in-progress': '[~]',
      pending: '[ ]',
      skipped: '[-]',
    };

    return [
      `Current tasks (${doneCount}/${total} done):`,
      ...todos.map((todo) => `- ${statusSymbol[todo.status]} ${todo.text}`),
    ].join('\n');
  }

  /**
   * Generates a title for the chat
   */
  async generateTitle(
    firstMessage: string,
    model?: string,
    requestHeaders?: Record<string, string>,
  ) {
    /**
     * Init OpenAI client
     */
    let openai: OpenAI;

    // create client
    switch (true) {
      /**
       * Ollama
       */
      case this.config.agent.llm.model === 'ollama': {
        openai = new OpenAI({
          apiKey: 'ollama',
          baseURL: `${this.config.agent.llm.config.url}/v1`,
          defaultHeaders: this.getTurnHeaders(requestHeaders),
        });
        model = this.config.agent.llm.config.utilityModel;
        break;
      }

      /**
       * OpenAI
       */
      case this.config.agent.llm.model === 'openai': {
        openai = new OpenAI({
          apiKey: this.config.agent.llm.config.apiKey,
          defaultHeaders: this.getTurnHeaders(requestHeaders),
        });
        model = this.config.agent.llm.config.utilityModel;
        break;
      }
      default:
        throw new Error(
          `Unknown model provider: ${this.config.agent.llm.model}`,
        );
        break;
    }

    /**
     * Attempt to generate a title
     */
    try {
      const completion = await openai.chat.completions.create({
        messages: [
          {
            content:
              `Create a concise 4-6 word title for a chat session that starts with this message. ` +
              `Reply with only the title, no quotes, no punctuation at the end:\n\n${firstMessage}`,
            role: 'user',
          },
        ],
        model,
      });
      const content = completion.choices[0]?.message?.content;
      return typeof content === 'string' ? content.trim() : '';
    } catch (err) {
      console.log(
        '[CopilotChatService] Error while getting title for chat:',
        err,
      );
      return '';
    }
  }

  /**
   * Get tools that we are allowed to run from our MCP server
   */
  getAllowedTools() {
    // all tools are always available; the local IDL Machine backend is the
    // fallback for anything not routed over an active websocket connection
    const tools: string[] = Object.values(MCP_TOOL_LOOKUP);

    // filter and return
    return tools.filter(this.policy.mcpTool);
  }

  /**
   * Gets the statically configured HTTP headers for the active LLM
   */
  getStaticHeaders(): Record<string, string> {
    return this.config.agent.llm.config.headers;
  }

  /**
   * An empty picker leaves only instructions explicitly required by the host.
   */
  getSystemInstructions(
    selection: ChatInstructionType,
    toolset: string,
  ): string {
    const policy = this.policy;
    const options = MCP_INSTRUCTION_REGISTRY.getInstructionOptionsForUI(policy);
    if (options.length === 0 && selection === '') {
      return this.loadManyInstructions([]);
    }
    if (!options.some((item) => item.id === selection.toLowerCase())) {
      throw new Error('Unknown or disabled instruction selection');
    }
    return [
      this.loadManyInstructions(['todo', 'fs', selection], policy),
      toolset,
    ].join('\n\n');
  }

  /**
   * Merges static headers with per-request headers, request headers win
   */
  getTurnHeaders(
    requestHeaders?: Record<string, string>,
  ): Record<string, string> {
    return { ...this.getStaticHeaders(), ...requestHeaders };
  }

  /**
   * Lists the configured chat instruction options and the instructions that
   * should be selected by default
   */
  async listChatInstructions(): Promise<ChatInstructionsResponse> {
    const options = await MCP_INSTRUCTION_REGISTRY.list({
      policy: this.policy,
    });
    const configured = this.config.agent.defaultInstructions;

    // configured default must be one of the selectable options
    const defaultInstructions =
      configured !== undefined && options.some((item) => item.id === configured)
        ? configured
        : (options[options.length - 1]?.id ?? '');

    return { options, defaultInstructions };
  }

  /**
   * Lists the configured example prompts shown on the chat welcome screen
   *
   * Lives here so we could fetch from a server with some kind of default configuration
   * for users
   */
  listExamplePrompts(): ExamplePrompt[] {
    return EXAMPLE_PROMPTS;
  }

  /**
   * Lists what models are available for selection
   */
  async listModels(
    requestHeaders?: Record<string, string>,
  ): Promise<AvailableModel[]> {
    switch (true) {
      /**
       * Ollama
       */
      case this.config.agent.llm.model === 'ollama': {
        const openai = new OpenAI({
          apiKey: 'ollama',
          baseURL: `${this.config.agent.llm.config.url}/v1`,
          defaultHeaders: this.getTurnHeaders(requestHeaders),
        });
        const page = await openai.models.list();
        return page.data
          .sort((a, b) => a.id.localeCompare(b.id))
          .map((m) => ({ description: '', id: m.id, name: m.id }));
      }

      /**
       * OpenAI
       */
      case this.config.agent.llm.model === 'openai': {
        const openai = new OpenAI({
          apiKey: this.config.agent.llm.config.apiKey,
          defaultHeaders: this.getTurnHeaders(requestHeaders),
        });
        const page = await openai.models.list();
        return page.data
          .filter((m) => m.id.startsWith('gpt-5'))
          .sort((a, b) => a.id.localeCompare(b.id))
          .map((m) => ({ description: '', id: m.id, name: m.id }));
        break;
      }
      default:
        throw new Error(
          `Unknown model provider: ${this.config.agent.llm.model}`,
        );
        break;
    }
  }

  /**
   * Load instruction file content for the given instruction type.
   */
  loadInstructions(
    instructions: ChatInstructionType,
    seen = new Set<string>(),
    policy?: IAgentPolicy,
  ): string {
    switch (true) {
      case MCP_INSTRUCTION_REGISTRY.hasInstruction(instructions):
        return MCP_INSTRUCTION_REGISTRY.getInstruction(
          instructions,
          seen,
          policy,
        );
      default:
        throw new Error('Unknown instructions type');
    }
  }

  /**
   * Appends host instructions and resolves each ID once, including recursive includes.
   */
  loadManyInstructions(
    instructions: ChatInstructionType[],
    policy?: IAgentPolicy,
  ) {
    const seen = new Set<string>();
    const additional = this.alwaysIncludeInstructions.filter((id) => {
      if (MCP_INSTRUCTION_REGISTRY.hasInstruction(id)) {
        return true;
      }
      LOG_MANAGER.log({
        log: IDL_AGENT_SERVER,
        type: 'warn',
        content: `Skipping unknown always-included instruction "${id}"`,
      });
      return false;
    });

    return [...instructions, ...additional]
      .filter((item) => item !== '')
      .map((item) => {
        const required =
          item === 'todo' || item === 'fs' || additional.includes(item);
        return this.loadInstructions(item, seen, required ? undefined : policy);
      })
      .filter((item) => item.trim())
      .join('\n\n---\n\n');
  }

  /** Run without chat UI side effects, including title generation. */
  run(
    request: AgentRunRequest,
    signal?: AbortSignal,
  ): AsyncIterable<AgentEvent> {
    return this.framework.streamChatCompletion(request, signal);
  }

  /** Generate a first-message title alongside the accepted turn, never on a raw run. */
  streamChatCompletion(
    request: ChatMessageRequest,
    connection?: AbortSignal,
  ): AsyncIterable<ChatStreamChunk> {
    if (request.conversationHistory.length !== 0) {
      return this.run(request, connection);
    }
    return this.framework.streamChatCompletion<ChatStreamChunk_Title>(
      request,
      connection,
      async (publish) => {
        try {
          const title = await this.generateTitle(
            request.message,
            request.model,
            request.requestHeaders,
          );
          if (title) {
            publish({ type: 'title', title });
          }
        } catch (error) {
          console.error('[Chat] Error generating title:', error);
        }
      },
    );
  }
}
