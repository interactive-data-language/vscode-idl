import { once } from 'node:events';

import { DEFAULT_AGENT_SERVER_CONFIG } from '@idl/types/agents';
import express from 'express';
import { copy } from 'fast-copy';

import { CreateConfigRoutes } from './config.routes';

jest.mock('@idl/mcp/server', () => ({
  MCPServer: {
    isStarted: true,
    instance: { listTools: () => [{ id: 'list-skills' }] },
  },
}));
jest.mock('@idl/mcp/language-server-tools', () => ({
  MCP_TASK_REGISTRY: { list: async () => ({ Example: 'Example task' }) },
}));
jest.mock('@idl/mcp/server-tools', () => ({
  MCP_SKILL_REGISTRY: { listDetails: async () => [{ name: 'example' }] },
}));
jest.mock('../mcp/create-standalone-mcp-server', () => ({
  MCP_INSTRUCTION_REGISTRY: { list: async () => [{ id: 'idl' }] },
}));
jest.mock('../helpers/load-config', () => ({ SaveConfig: jest.fn() }));
jest.mock('../helpers/validate-config', () => ({ ValidateConfig: () => [] }));

describe('Configuration inventory', () => {
  it('keeps disabled items visible and updates enabled flags after a PUT', async () => {
    const config = copy(DEFAULT_AGENT_SERVER_CONFIG);
    const app = express();
    const onAgentChange = jest.fn();
    app.use(
      express.json(),
      CreateConfigRoutes(config, undefined, onAgentChange),
    );
    const server = app.listen(0, '127.0.0.1');
    try {
      await once(server, 'listening');
      const address = server.address();
      if (!address || typeof address === 'string') {
        throw new Error('Expected a TCP listener');
      }
      const url = `http://127.0.0.1:${address.port}`;
      for (const enabled of [false, true]) {
        const mcp = {
          mcpToolWhitelist: ['list-skills'],
          mcpToolBlackList: enabled ? [] : [' LIST-SKILLS '],
          instructionsWhitelist: ['idl'],
          instructionsBlacklist: enabled ? [] : ['idl'],
          skillWhitelist: ['example'],
          skillBlacklist: enabled ? [] : ['example'],
          enviToolWhitelist: ['Example'],
          enviToolBlacklist: enabled ? [] : ['Example'],
        };
        const update = await fetch(url, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ agent: { mcp } }),
        });
        expect(update.status).toBe(200);
        expect(onAgentChange).toHaveBeenCalledTimes(enabled ? 2 : 1);
        for (const list of [
          'mcp-tools',
          'agent-instructions',
          'agent-skills',
          'envi-tools',
        ]) {
          const response = await fetch(`${url}/list/${list}`);
          expect(await response.json()).toEqual([
            expect.objectContaining({ enabled }),
          ]);
        }
      }
    } finally {
      server.close();
    }
  });
});
