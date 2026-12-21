import type { ChatMessageRequest, ChatStreamChunk } from '@idl/types/chat';

/** One turn. Conversation history is owned by the selected runtime. */
export type AgentRunRequest = Pick<
  ChatMessageRequest,
  | 'currentTodos'
  | 'instructions'
  | 'message'
  | 'model'
  | 'requestHeaders'
  | 'sessionId'
>;

/** Reuse the existing event payloads without chat titles or SSE framing. */
export type AgentEvent = Exclude<ChatStreamChunk, { type: 'title' }>;

/** Resolve the owner once and use the same runner for follow-up cancellation. */
export interface IAgentRunner {
  /** Stable owner, independent of which agent is currently the default. */
  readonly agentId: string;
  /** Interrupt the active turn without deleting history. */
  cancel(sessionId: string): Promise<void>;
  /** Stream events for a single turn. */
  run(
    request: AgentRunRequest,
    signal?: AbortSignal,
  ): AsyncIterable<AgentEvent>;
}
