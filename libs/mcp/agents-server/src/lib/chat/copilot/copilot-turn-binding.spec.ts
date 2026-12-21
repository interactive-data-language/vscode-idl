import { CopilotClient } from '@github/copilot-sdk';
import {
  MCP_CONTEXT_HEADER,
  MCP_SCOPED_PATH,
  MCPServer,
} from '@idl/mcp/server';
import { DEFAULT_AGENT_SERVER_CONFIG } from '@idl/types/agents';
import { copy } from 'fast-copy';

import { Chat } from '../chat.class';
import { IDL_MCP_NAME } from './copilot-chat-framework.interface';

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
  let emit: (event: { type: string; timestamp: string }) => void;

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
    jest.restoreAllMocks();
  });

  async function Run(connection?: AbortSignal) {
    const types = [];
    for await (const chunk of chat.streamChatCompletion(REQUEST, connection)) {
      types.push(chunk.type);
    }
    return types;
  }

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
