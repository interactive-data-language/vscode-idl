import { CreateAgentPolicy } from '@idl/mcp/shared';
import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';
import { Client } from '@modelcontextprotocol/client';
import { InMemoryTransport, McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';

import type { IMCPToolExecutionContext } from './mcp-server.interface';
import { MCPToolExecutor } from './mcp-tool-executor.class';
import { MCPToolRegistry } from './mcp-tool-registry.class';

const NAME = MCP_TOOL_LOOKUP.GET_SKILL;
const INFO = {
  title: 'Skill',
  description: 'Read a skill',
  inputSchema: { skillName: z.string() },
};
const OK = { isError: false, content: [] };

function Scope() {
  return { policy: CreateAgentPolicy({}) };
}

function Executor() {
  return new MCPToolExecutor({ log: jest.fn() }, jest.fn());
}

describe('MCP tool registry', () => {
  it('scopes SDK discovery without changing standalone inventory', async () => {
    const registry = new MCPToolRegistry(Executor());
    const handler = jest.fn().mockReturnValue(OK);
    const deferred = MCP_TOOL_LOOKUP.RUN_ENVI_TOOL;
    registry.register(NAME, INFO, handler);
    registry.register(deferred, INFO, handler);

    async function Discover(blacklist: string[]) {
      const server = new McpServer({ name: 'server', version: '1' });
      const client = new Client({ name: 'client', version: '1' });
      const [left, right] = InMemoryTransport.createLinkedPair();
      const policy = CreateAgentPolicy({ mcpToolBlackList: blacklist });
      registry.attach(server, () => ({ policy }));
      await server.connect(left);
      try {
        await client.connect(right);
        return (await client.listTools()).tools.map((tool) => tool.name);
      } finally {
        await client.close();
        await server.close();
      }
    }

    expect(
      await Promise.all([Discover([NAME]), Discover([deferred]), Discover([])]),
    ).toEqual([[deferred], [NAME], [NAME, deferred]]);
    expect(registry.list().map((item) => item.id)).toEqual([NAME, deferred]);
  });

  it('rechecks permissions and cancellation after waiting in the queue', async () => {
    const executor = Executor();
    const controller = new AbortController();
    const turn = new AbortController();
    const send = jest.fn();
    const handler = jest.fn().mockReturnValue(OK);
    const signal = new AbortController().signal;
    let scope = Scope();
    const first = executor.execute(NAME, {}, () => OK, Scope, signal, send);
    const revoked = executor.execute(
      NAME,
      {},
      handler,
      () => ({ ...Scope(), turnSignal: turn.signal }),
      signal,
      send,
    );
    const denied = executor.execute(
      NAME,
      {},
      handler,
      () => scope,
      signal,
      send,
    );
    const cancelled = executor.execute(
      NAME,
      {},
      handler,
      Scope,
      controller.signal,
      send,
    );
    scope = { policy: CreateAgentPolicy({ mcpToolBlackList: [NAME] }) };
    controller.abort();
    turn.abort();
    expect((await first).isError).toBe(false);
    expect((await revoked).isError).toBe(true);
    expect((await denied).isError).toBe(true);
    expect((await cancelled).isError).toBe(true);
    expect(handler).not.toHaveBeenCalled();
  });

  it('rejects duplicates and validates strict arguments before dispatch', async () => {
    const registry = new MCPToolRegistry(Executor());
    const handler = jest.fn().mockReturnValue(OK);
    registry.register(NAME, INFO, handler);
    expect(() => registry.register(NAME, INFO, handler)).toThrow(
      'already registered',
    );
    const server = new McpServer({ name: 'server', version: '1' });
    const client = new Client({ name: 'client', version: '1' });
    const [left, right] = InMemoryTransport.createLinkedPair();
    registry.attach(server, Scope);
    await server.connect(left);
    try {
      await client.connect(right);
      const invalid = await client.callTool({
        name: NAME,
        arguments: { skillName: 'a', extra: true },
      });
      expect(invalid.isError).toBe(true);
      expect(handler).not.toHaveBeenCalled();
      await client.callTool({ name: NAME, arguments: { skillName: 'a' } });
      expect(handler).toHaveBeenCalledTimes(1);
    } finally {
      await client.close();
      await server.close();
    }
  });

  it('serializes calls and routes progress only to the active caller', async () => {
    const executor = Executor();
    const order: string[] = [];
    const first = jest.fn();
    const second = jest.fn();
    const run = (label: string, send: typeof first) =>
      executor.execute(
        NAME,
        {},
        async (context) => {
          order.push(label);
          await executor.notify(context.executionId, { message: label });
          order.push(`${label} done`);
          return OK;
        },
        Scope,
        new AbortController().signal,
        send,
      );
    await Promise.all([run('a', first), run('b', second)]);
    expect(order).toEqual(['a', 'a done', 'b', 'b done']);
    expect(first.mock.calls).toEqual([[{ message: 'a' }]]);
    expect(second.mock.calls).toEqual([[{ message: 'b' }]]);
  });

  it.each(['success', 'failure', 'cancel'])(
    'cleans up progress after %s',
    async (outcome) => {
      const executor = Executor();
      const controller = new AbortController();
      const send = jest.fn();
      let id = '';
      const result = await executor.execute(
        NAME,
        {},
        async (context: IMCPToolExecutionContext) => {
          id = context.executionId;
          await context.notify({ message: 'active' });
          if (outcome === 'failure') {
            throw new Error('failed');
          }
          if (outcome === 'cancel') {
            controller.abort();
            await context.notify({ message: 'cancelled' });
          }
          return OK;
        },
        Scope,
        controller.signal,
        send,
      );
      expect(result.isError).toBe(outcome !== 'success');
      await executor.notify(id, { message: 'late' });
      expect(send.mock.calls).toEqual([[{ message: 'active' }]]);
    },
  );
});
