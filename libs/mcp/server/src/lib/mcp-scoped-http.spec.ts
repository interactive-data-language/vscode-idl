import { once } from 'node:events';

import type { LogManager } from '@idl/logger';
import { CreateAgentPolicy } from '@idl/mcp/shared';
import type { IDLIndex } from '@idl/parsing/index';
import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';
import express from 'express';

import { MCPServer } from './mcp-server.class';
import { MCP_CONTEXT_HEADER, MCP_SCOPED_PATH } from './mcp-server.interface';

const { IDLIndex: MockIndex } = jest.createMockFromModule<{
  IDLIndex: new () => IDLIndex;
}>('@idl/parsing/index');
const { LogManager: MockLogger } = jest.createMockFromModule<{
  LogManager: new () => LogManager;
}>('@idl/logger');

it('keeps scoped requests separate from standalone MCP and out of logs', async () => {
  const app = express();
  app.use(express.json());
  const logger = new MockLogger();
  const server = MCPServer.start({
    app,
    logManager: logger,
    idlIndex: new MockIndex(),
    idlExecutionCallback: jest.fn(),
    toolInvokedCallback: jest.fn(),
    failCallback: jest.fn(),
  });
  const name = MCP_TOOL_LOOKUP.LIST_SKILLS;
  const info = { title: 'Test', description: 'Test', inputSchema: {} };
  const handler = jest.fn().mockReturnValue({ isError: false, content: [] });
  server.registerTool(name, info, handler);
  server.registerTool(MCP_TOOL_LOOKUP.GET_SKILL, info, handler);
  const controller = new AbortController();
  const session = { agentId: 'one', sessionId: 'chat' };
  const key = server.bindTurn(
    session,
    CreateAgentPolicy({ mcpToolWhitelist: [name] }),
    controller.signal,
  );
  const http = app.listen(0, '127.0.0.1');
  try {
    await once(http, 'listening');
    const address = http.address();
    if (!address || typeof address === 'string') {
      throw new Error('Expected a TCP listener');
    }
    const url = `http://127.0.0.1:${address.port}`;
    const post = (path: string, binding?: string, call = false) =>
      fetch(url + path, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/event-stream',
          ...(binding ? { [MCP_CONTEXT_HEADER]: binding } : {}),
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: call ? 'tools/call' : 'tools/list',
          params: call ? { name, arguments: {} } : {},
        }),
      });

    expect((await post(MCP_SCOPED_PATH)).status).toBe(403);
    expect((await post(MCP_SCOPED_PATH, 'unknown-binding')).status).toBe(403);
    expect((await post('/mcp', key)).status).toBe(403);
    const scoped = await (await post(MCP_SCOPED_PATH, key)).text();
    expect(scoped).toContain(name);
    expect(scoped).not.toContain(MCP_TOOL_LOOKUP.GET_SKILL);
    await (await post(MCP_SCOPED_PATH, key, true)).text();
    expect(handler.mock.calls[0][0].session).toEqual(session);

    controller.abort();
    expect((await post(MCP_SCOPED_PATH, key, true)).status).toBe(403);
    expect(handler).toHaveBeenCalledTimes(1);
    const standalone = await (await post('/mcp')).text();
    expect(standalone).toContain(MCP_TOOL_LOOKUP.GET_SKILL);
    expect(standalone).toContain(name);
    const logs = JSON.stringify(jest.mocked(logger.log).mock.calls);
    expect(logs).not.toContain(key);
    expect(logs).not.toContain('unknown-binding');
  } finally {
    http.close();
    MCPServer.stop();
  }
});
