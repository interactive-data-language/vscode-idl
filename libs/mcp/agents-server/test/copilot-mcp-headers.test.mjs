import {
  approveAll,
  CopilotClient,
  RuntimeConnection,
} from '@github/copilot-sdk';
import { NodeStreamableHTTPServerTransport } from '@modelcontextprotocol/node';
import { McpServer } from '@modelcontextprotocol/server';
import { deepEqual, equal } from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { mkdtempDisposableSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { arch, platform } from 'node:process';
import { test } from 'node:test';

// Run outside Jest so the SDK launches its native stdio runtime as in production.
test('Copilot sends the current turn header for discovery and execution', async (t) => {
  const home = mkdtempDisposableSync(join(tmpdir(), 'copilot-mcp-'));
  const observed = [];
  const http = createServer(async (req, res) => {
    if (req.method !== 'POST') {
      res.writeHead(405).end();
      return;
    }
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = JSON.parse(Buffer.concat(chunks).toString());
    observed.push([body.method, req.headers['x-agent-context']]);
    const server = new McpServer({ name: 'fixture', version: '1' });
    server.registerTool('probe', { inputSchema: {} }, () => ({
      content: [{ type: 'text', text: 'ok' }],
    }));
    const transport = new NodeStreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });
    res.on('close', () => server.close());
    await server.connect(transport);
    await transport.handleRequest(req, res, body);
  });
  t.after(() => {
    http.close();
    home.remove();
  });
  http.listen(0, '127.0.0.1');
  await once(http, 'listening');
  const url = `http://127.0.0.1:${http.address().port}`;
  const key = `${platform}-${arch}`;
  const require = createRequire(import.meta.url);
  const path = join(
    dirname(require.resolve(`@github/copilot-sdk-${key}/package.json`)),
    'prebuilds',
    key,
    platform === 'win32' ? 'copilot-runtime.exe' : 'copilot-runtime',
  );
  function CreateClient() {
    return new CopilotClient({
      mode: 'empty',
      baseDirectory: home.path,
      connection: RuntimeConnection.forStdio({ path, args: [] }),
      onGitHubTelemetry: () => undefined,
    });
  }
  let client = CreateClient();
  const sessionId = `idl-agent-${Buffer.from(
    JSON.stringify(['specialist', randomUUID()]),
  ).toString('hex')}`;
  try {
    await client.start();
    for (const turn of [
      'first',
      'replacement',
      'after-disconnect',
      'after-restart',
    ]) {
      if (turn === 'after-restart') {
        await client.stop();
        client = CreateClient();
        await client.start();
      }
      observed.length = 0;
      const config = {
        availableTools: ['mcp:fixture'],
        model: 'local',
        provider: { type: 'openai', baseUrl: `${url}/v1` },
        onPermissionRequest: approveAll,
        enableSessionTelemetry: false,
        mcpServers: {
          fixture: {
            type: 'http',
            url: `${url}/mcp`,
            headers: { 'X-Agent-Context': turn },
            tools: ['probe'],
          },
        },
      };
      const session =
        turn === 'first'
          ? await client.createSession({ sessionId, ...config })
          : await client.resumeSession(sessionId, config);
      equal(session.sessionId, sessionId);
      const { mcp } = session.rpc;
      await mcp.list();
      const serverName = 'fixture';
      const { tools } = await mcp.listTools({ serverName });
      equal(tools[0].name, 'probe');
      await mcp.callTool({ serverName, toolName: 'probe', arguments: {} });
      for (const method of ['tools/list', 'tools/call']) {
        const requests = observed.filter(([name]) => name === method);
        deepEqual([...new Set(requests.map(([, header]) => header))], [turn]);
      }
      if (turn === 'replacement') await session.disconnect();
    }
  } finally {
    await client.stop();
  }
});
