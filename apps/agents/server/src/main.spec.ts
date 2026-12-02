import {
  LoadConfig,
  StartAgentsServer,
  ValidateConfig,
} from '@idl/mcp/agents-server';
import {
  DEFAULT_AGENT_SERVER_CONFIG,
  type IAgentServerConfig,
} from '@idl/types/agents';
import { copy } from 'fast-copy';
import { parentPort } from 'worker_threads';

import type {
  AgentsServerMessage,
  AgentsServerRequest,
} from './protocol.interface';

jest.mock('@idl/idl/files', () => ({
  FindMatchingIDLInstalls: jest.fn(),
}));
jest.mock('@idl/mcp/agents-server', () => ({
  LoadConfig: jest.fn(),
  LOG_MANAGER: { setInterceptor: jest.fn() },
  StartAgentsServer: jest.fn(),
  ValidateConfig: jest.fn(),
}));
jest.mock('worker_threads', () => ({
  isMainThread: false,
  parentPort: { on: jest.fn(), postMessage: jest.fn() },
  workerData: { configFile: 'host-config.json' },
}));

describe('Worker startup overrides', () => {
  const port = parentPort;
  if (!port) {
    throw new Error('Expected a mocked worker port');
  }
  let config: IAgentServerConfig;
  let handleMessage: ((message: string) => void) | undefined;

  async function Request(
    request: Extract<AgentsServerRequest, { id: number }>,
  ): Promise<AgentsServerMessage> {
    const handle = handleMessage;
    if (handle === undefined) {
      throw new Error('Worker message handler was not registered');
    }
    return new Promise((resolve) => {
      jest.mocked(port.postMessage).mockImplementation((raw: string) => {
        const reply: AgentsServerMessage = JSON.parse(raw);
        if ('id' in reply && reply.id === request.id) {
          resolve(reply);
        }
      });
      handle(JSON.stringify(request));
    });
  }

  beforeEach(async () => {
    jest.resetAllMocks();
    handleMessage = undefined;
    config = copy(DEFAULT_AGENT_SERVER_CONFIG);
    jest.mocked(LoadConfig).mockResolvedValue(config);
    jest.mocked(ValidateConfig).mockReturnValue([]);
    jest.mocked(StartAgentsServer).mockResolvedValue({
      port: 3000,
      stop: jest.fn(),
    });
    jest.mocked(port.on).mockImplementation((event, listener) => {
      if (event === 'message') {
        handleMessage = listener;
      }
      return port;
    });

    const { log, warn, error } = console;
    try {
      await jest.isolateModulesAsync(async () => {
        await import('./main');
      });
    } finally {
      Object.assign(console, { log, warn, error });
    }
  });

  it('passes host instructions to startup without adding them to config', async () => {
    const original = copy(config);

    expect(
      await Request({
        id: 1,
        type: 'start',
        overrides: {
          alwaysIncludeInstructions: ['app-help'],
        },
      }),
    ).toEqual({ id: 1, type: 'ready', port: 3000 });
    expect(StartAgentsServer).toHaveBeenCalledWith(
      config,
      'host-config.json',
      undefined,
      ['app-help'],
    );
    expect(await Request({ id: 2, type: 'get-config' })).toEqual({
      id: 2,
      type: 'config',
      config: original,
    });
  });

  it('continues to accept start messages from hosts without overrides', async () => {
    expect(await Request({ id: 1, type: 'start' })).toEqual({
      id: 1,
      type: 'ready',
      port: 3000,
    });
    expect(StartAgentsServer).toHaveBeenCalledWith(
      config,
      'host-config.json',
      undefined,
      undefined,
    );
  });
});
