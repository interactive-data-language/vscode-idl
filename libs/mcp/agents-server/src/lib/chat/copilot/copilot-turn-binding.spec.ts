import { once } from 'node:events';

import { CopilotClient } from '@github/copilot-sdk';
import {
  MCP_CONTEXT_HEADER,
  MCP_SCOPED_PATH,
  MCPServer,
} from '@idl/mcp/server';
import { DEFAULT_AGENT_SERVER_CONFIG } from '@idl/types/agents';
import express from 'express';
import { copy } from 'fast-copy';

import { CreateChatRoutes } from '../../routes/chat.routes';
import { AgentManager } from '../agent-manager.class';
import type { IAgentRunner } from '../agent-runner.interface';
import { Chat } from '../chat.class';
import {
  COPILOT_SESSION_CACHE_CONFIG,
  IDL_MCP_NAME,
} from './copilot-chat-framework.interface';

jest.mock('@github/copilot-sdk', () => ({
  CopilotClient: jest.fn(),
  RuntimeConnection: { forStdio: jest.fn() },
  defineTool: jest.fn(),
  approveAll: jest.fn(),
}));
jest.mock('../../helpers/get-copilot-executable', () => ({
  GetCopilotExecutable: jest.fn(),
}));
jest.mock('../../mcp/create-standalone-mcp-server', () => ({
  MCP_INSTRUCTION_REGISTRY: { getInstructionOptionsForUI: () => [] },
}));
jest.mock('@idl/mcp/server', () => ({
  ...jest.requireActual('@idl/mcp/server'),
  MCPServer: { instance: { bindTurn: jest.fn() } },
}));

const REQUEST = {
  conversationHistory: [],
  instructions: '',
  message: 'test',
  model: 'test',
  sessionId: 'conversation',
};

describe('Copilot turn bindings', () => {
  const bind = jest.mocked(MCPServer.instance.bindTurn);
  const resumeSession = jest.fn();
  const createSession = jest.fn();
  const interruptMainTurn = jest.fn();
  const send = jest.fn();
  let chat: Chat;
  let emit: (event: { type: string; timestamp: string; data?: object }) => void;

  beforeEach(() => {
    jest.resetAllMocks();
    bind.mockReturnValueOnce('first').mockReturnValueOnce('second');
    resumeSession.mockResolvedValue({
      disconnect: jest.fn(),
      getEvents: async () => [],
      on: (listener: typeof emit) => {
        emit = listener;
        return jest.fn();
      },
      rpc: { interruptMainTurn, options: { update: jest.fn() } },
      send,
    });
    Object.assign(CopilotClient.prototype, {
      start: jest.fn().mockResolvedValue(undefined),
      stop: jest.fn(),
      resumeSession,
      createSession,
    });
    chat = new Chat(copy(DEFAULT_AGENT_SERVER_CONFIG));
    jest.spyOn(chat, 'generateTitle').mockReturnValue(undefined);
  });

  afterEach(async () => {
    await chat.disconnect();
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  async function Run(
    connection?: AbortSignal,
    owner: IAgentRunner = chat,
    request = REQUEST,
  ) {
    const types = [];
    for await (const chunk of owner.run(request, connection)) {
      types.push(chunk.type);
    }
    return types;
  }

  describe('agent ownership', () => {
    const config = DEFAULT_AGENT_SERVER_CONFIG;
    const settings = { default: config.agent, other: config.agent };

    it('isolates matching conversations and interrupts only their owner', async () => {
      const agents = new AgentManager(config, [], settings);
      jest.spyOn(Chat.prototype, 'generateTitle').mockResolvedValue('');
      const firstStarted = new Promise<void>((resolve) => {
        send.mockImplementationOnce(async () => resolve());
      });
      const secondStarted = new Promise<void>((resolve) => {
        send.mockImplementationOnce(async () => resolve());
      });
      const first = Run(undefined, agents.resolve());
      await firstStarted;
      const second = Run(undefined, agents.resolve('other'));
      await secondStarted;
      await agents.resolve().cancel(REQUEST.sessionId);
      expect(await first).toEqual(['cancelled']);
      expect(bind.mock.calls[1][0]).toEqual({
        agentId: 'other',
        sessionId: REQUEST.sessionId,
      });
      expect(bind.mock.calls[1][2].aborted).toBe(false);
      emit({ type: 'session.idle', timestamp: new Date().toISOString() });
      expect(await second).toEqual(['done']);
      expect(interruptMainTurn).toHaveBeenCalledTimes(1);
      await agents.disconnect();
    });

    it('keeps SDK ownership across eviction, restart and default changes', async () => {
      jest.useFakeTimers();
      jest.spyOn(Chat.prototype, 'generateTitle').mockResolvedValue('');
      const session = await resumeSession();
      resumeSession.mockClear().mockRejectedValueOnce(new Error('missing'));
      createSession.mockResolvedValue(session);
      send.mockImplementation(async () => {
        emit({ type: 'session.idle', timestamp: new Date().toISOString() });
      });
      const agents = new AgentManager(config, [], settings);
      await Run(undefined, agents.resolve('other'));
      const id = createSession.mock.calls[0][0].sessionId;
      expect(id).not.toBe(REQUEST.sessionId);
      jest.advanceTimersByTime(
        COPILOT_SESSION_CACHE_CONFIG.SESSION_IDLE_TIMEOUT,
      );
      expect(session.disconnect).toHaveBeenCalledTimes(1);
      await Run(undefined, agents.resolve('other'));
      expect(resumeSession.mock.calls[1][0]).toBe(id);
      await agents.disconnect();

      const restarted = new AgentManager(config, [], settings, 'other');
      await Run(undefined, restarted.resolve());
      await Run(undefined, restarted.resolve('default'));
      expect(resumeSession.mock.calls[2][0]).toBe(id);
      expect(resumeSession.mock.calls[3][0]).toBe(REQUEST.sessionId);
      jest.spyOn(console, 'error').mockImplementation(() => undefined);
      for (const sessionId of [id, id.toUpperCase(), `../${id}`]) {
        expect(
          await Run(undefined, restarted.resolve('default'), {
            ...REQUEST,
            sessionId,
          }),
        ).toEqual(['error']);
      }
      expect(resumeSession).toHaveBeenCalledTimes(4);
      await restarted.disconnect();
    });

    it('starts independent providers lazily and releases clients and timers', async () => {
      jest.useFakeTimers();
      const remote = copy(config);
      remote.agent.llm = {
        model: 'openai',
        config: {
          apiKey: 'test-key',
          defaultModel: 'a',
          utilityModel: 'b',
          headers: {},
        },
      };
      const local = copy(remote.agent);
      local.llm = {
        model: 'ollama',
        config: {
          defaultModel: 'local',
          utilityModel: 'local',
          maxOutputTokens: 10,
          maxPromptTokens: 100,
          url: 'http://localhost:11434',
          headers: { 'x-local': 'test' },
        },
      };
      const agents = new AgentManager(remote, [], {
        default: remote.agent,
        local,
      });
      jest.spyOn(Chat.prototype, 'generateTitle').mockResolvedValue('');
      send.mockImplementation(async () => {
        emit({ type: 'session.idle', timestamp: new Date().toISOString() });
      });
      expect(() => agents.resolve('unknown')).toThrow('Unknown agent');
      expect(agents.resolve()).toBe(agents.resolve('default'));
      expect(CopilotClient.prototype.start).not.toHaveBeenCalled();
      await Run(undefined, agents.resolve());
      expect(CopilotClient.prototype.start).toHaveBeenCalledTimes(1);
      await Run(undefined, agents.resolve('local'));
      expect(resumeSession.mock.calls[0][1].provider).toMatchObject({
        apiKey: 'test-key',
        headers: {},
      });
      expect(resumeSession.mock.calls[1][1].provider).toMatchObject({
        headers: { 'x-local': 'test' },
        baseUrl: 'http://localhost:11434/v1',
      });
      expect(resumeSession.mock.calls[1][1].provider).not.toHaveProperty(
        'apiKey',
      );
      expect(jest.getTimerCount()).toBe(2);
      await agents.disconnect();
      expect(jest.getTimerCount()).toBe(0);
      const stops = jest.mocked(CopilotClient.prototype.stop).mock.contexts;
      expect(new Set(stops).size).toBe(2);
    });
  });

  it('starts both calls before either responds and streams the title independently', async () => {
    let finishTitle: (title: string) => void;
    const title = jest.mocked(chat.generateTitle).mockImplementation(
      () =>
        new Promise<string>((resolve) => {
          finishTitle = resolve;
        }),
    );
    const started = new Promise<void>((resolve) => {
      send.mockImplementationOnce(async () => resolve());
    });
    const stream = chat.streamChatCompletion(REQUEST)[Symbol.asyncIterator]();
    const first = stream.next();
    await started;
    expect(title).toHaveBeenCalledTimes(1);
    finishTitle('Example');
    expect((await first).value).toEqual({ type: 'title', title: 'Example' });
    emit({ type: 'session.idle', timestamp: new Date().toISOString() });
    expect((await stream.next()).value).toEqual({ type: 'done' });
    await stream.return?.();
  });

  it('streams text and todos directly, adding titles only for chat SSE', async () => {
    const title = jest.mocked(chat.generateTitle).mockResolvedValue('Example');
    send.mockImplementation(async () => {
      const timestamp = new Date().toISOString();
      emit({
        type: 'assistant.message_delta',
        timestamp,
        data: { deltaContent: 'hello' },
      });
      await Promise.resolve();
      emit({
        type: 'tool.execution_complete',
        timestamp,
        data: {
          toolCallId: 'update',
          toolDescription: { name: 'todo-update' },
          success: true,
        },
      });
      emit({ type: 'session.idle', timestamp });
    });
    const runner: IAgentRunner = chat;
    const events = [];
    for await (const event of runner.run({
      sessionId: 'other',
      instructions: '',
      model: 'test',
      message: 'hello',
    })) {
      events.push(event.type);
    }
    expect(events).toEqual(['text_chunk', 'todo_update', 'done']);
    expect(title).not.toHaveBeenCalled();

    const app = express();
    app.use(express.json(), CreateChatRoutes(chat));
    const server = app.listen(0, '127.0.0.1');
    try {
      await once(server, 'listening');
      const address = server.address();
      if (!address || typeof address === 'string') {
        throw new Error('Expected a TCP listener');
      }
      const currentTodos = [{ id: '1', text: 'inspect', status: 'pending' }];
      const response = await fetch(`http://127.0.0.1:${address.port}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...REQUEST, currentTodos }),
      });
      expect(response.headers.get('content-type')).toContain(
        'text/event-stream',
      );
      const chunks = (await response.text())
        .trim()
        .split('\n\n')
        .map((line) => JSON.parse(line.slice('data: '.length)));
      expect(chunks).toEqual([
        expect.objectContaining({ type: 'text_chunk', content: 'hello' }),
        { type: 'title', title: 'Example' },
        { type: 'todo_update', todos: currentTodos },
        { type: 'done' },
      ]);
      expect(title).toHaveBeenCalledTimes(1);
    } finally {
      server.close();
    }
  });

  it('rotates the scoped header on resume and revokes each completed turn', async () => {
    send.mockImplementation(async () => {
      emit({ type: 'session.idle', timestamp: new Date().toISOString() });
    });
    for (const [i, token] of ['first', 'second'].entries()) {
      expect(await Run()).toEqual(['done']);
      const options = resumeSession.mock.calls[i][1].mcpServers[IDL_MCP_NAME];
      expect(options.url.endsWith(MCP_SCOPED_PATH)).toBe(true);
      expect(options.headers).toEqual({ [MCP_CONTEXT_HEADER]: token });
      expect(bind.mock.calls[i][0].sessionId).toBe(REQUEST.sessionId);
      expect(bind.mock.calls[i][2].aborted).toBe(true);
    }
  });

  it('revokes failed setup and releases the conversation', async () => {
    const log = jest
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    resumeSession.mockRejectedValueOnce(new Error('missing'));
    createSession.mockRejectedValueOnce(new Error('setup failed: first'));
    expect(await Run()).toEqual(['error']);
    expect(JSON.stringify(log.mock.calls)).not.toContain('first');
    expect(bind.mock.calls[0][2].aborted).toBe(true);
    send.mockRejectedValueOnce(new Error('send failed'));
    expect(await Run()).toEqual(['error']);
    expect(bind.mock.calls[1][2].aborted).toBe(true);
  });

  it.each(['connection', 'shutdown', 'revision', 'cancel'])(
    'protects the active turn from overlap and revokes on %s',
    async (reason) => {
      const connection = new AbortController();
      const started = new Promise<void>((resolve) => {
        send.mockImplementation(async () => resolve());
      });
      const first = Run(connection.signal);
      await started;
      expect(await Run()).toEqual(['error']);
      expect(bind).toHaveBeenCalledTimes(1);
      const signal = bind.mock.calls[0][2];
      expect(signal.aborted).toBe(false);
      switch (reason) {
        case 'connection':
          connection.abort();
          break;
        case 'revision':
          chat.cancelActiveTurns();
          break;
        case 'shutdown':
          await chat.disconnect();
          break;
        default:
          await chat.cancelSession(REQUEST.sessionId);
      }
      expect(signal.aborted).toBe(true);
      expect(await first).toEqual(['cancelled']);
    },
  );
});
