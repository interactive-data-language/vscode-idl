import type { IAgentServerConfig } from '@idl/types/agents';
import type { ChatInstructionType } from '@idl/types/chat';
import { copy } from 'fast-copy';
import { isDeepStrictEqual } from 'util';

import { Chat } from './chat.class';

/** Settings indexed by stable agent ID, independent of the host configuration. */
export type AgentSettings = Record<string, IAgentServerConfig['agent']>;

/** Owns one lazy chat runtime per agent revision. */
export class AgentManager {
  private closed = false;
  private defaultAgent: string;
  /** Snapshot the listening port: changing host settings requires a restart. */
  private readonly host: IAgentServerConfig;
  private readonly retiring = new Set<Promise<void>>();
  private readonly runtimes = new Map<string, Chat>();
  private settings: AgentSettings;

  constructor(
    host: IAgentServerConfig,
    private readonly instructions: ChatInstructionType[] = [],
    settings: AgentSettings = { default: host.agent },
    defaultAgent = 'default',
  ) {
    this.host = copy(host);
    this.update(settings, defaultAgent);
  }

  /** Stop all clients, including revisions still shutting down. */
  async disconnect(): Promise<void> {
    this.closed = true;
    await Promise.all([
      ...this.retiring,
      ...Array.from(this.runtimes.values(), (chat) => chat.disconnect()),
    ]);
    this.runtimes.clear();
  }

  /** Resolve once per operation; an explicit unknown ID never falls back. */
  resolve(agentId = this.defaultAgent): Chat {
    if (this.closed) {
      throw new Error('Agent manager is disconnected.');
    }
    if (!Object.prototype.hasOwnProperty.call(this.settings, agentId)) {
      throw new Error('Unknown agent.');
    }
    let chat = this.runtimes.get(agentId);
    if (!chat) {
      chat = new Chat(
        { ...this.host, agent: this.settings[agentId] },
        this.instructions,
        agentId,
      );
      this.runtimes.set(agentId, chat);
    }
    return chat;
  }

  /** Publish validated settings and synchronously revoke only changed owners. */
  update(settings: AgentSettings, defaultAgent: string): void {
    if (!Object.prototype.hasOwnProperty.call(settings, defaultAgent)) {
      throw new Error('Unknown default agent.');
    }
    const next = copy(settings);
    for (const [id, chat] of this.runtimes) {
      if (!isDeepStrictEqual(this.settings[id], next[id])) {
        this.runtimes.delete(id);
        const shutdown = chat.disconnect();
        this.retiring.add(shutdown);
        void shutdown.finally(() => this.retiring.delete(shutdown));
      }
    }
    this.settings = next;
    this.defaultAgent = defaultAgent;
  }
}
