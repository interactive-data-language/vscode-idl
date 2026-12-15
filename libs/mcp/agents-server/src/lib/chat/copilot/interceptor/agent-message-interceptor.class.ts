import {
  type CopilotRequestContext,
  CopilotRequestHandler,
} from '@github/copilot-sdk';
import { createHash } from 'crypto';
import { appendFileSync, mkdirSync, readFileSync } from 'fs';
import { join } from 'path';

import { IsObject, KnownTargets, OfferedTools } from './known-targets';
import { RepairToolStream } from './repair-tool-stream';

/** Intercepts HTTP model messages before the runtime records or dispatches their tool calls. */
export class AgentMessageInterceptor extends CopilotRequestHandler {
  constructor(
    private readonly historyDir: string,
    private readonly root: string,
  ) {
    super();
  }

  /** Previous offers (including tools never called) aren't in the replayed transcript. */
  private previousOffers(sessionId: string, tools: string[]): Set<string> {
    const key = createHash('sha256').update(sessionId).digest('hex');
    const file = join(this.historyDir, `${key}.jsonl`);
    const names = new Set<string>();
    try {
      for (const line of readFileSync(file, 'utf8').split('\n')) {
        if (!line) continue;
        const batch: unknown = JSON.parse(line);
        if (
          !Array.isArray(batch) ||
          !batch.every((t) => typeof t === 'string')
        ) {
          throw new Error('Invalid offered-tool history');
        }
        for (const name of batch) names.add(name);
      }
    } catch (error) {
      if (!IsObject(error) || error.code !== 'ENOENT') throw error;
    }
    const added = tools.filter((t) => !names.has(t));
    if (added.length) {
      mkdirSync(this.historyDir, { recursive: true });
      appendFileSync(file, `${JSON.stringify(added)}\n`, { mode: 0o600 });
    }
    return names;
  }

  protected override async sendRequest(
    request: Request,
    ctx: CopilotRequestContext,
  ): Promise<Response> {
    const path = new URL(request.url).pathname;
    const responses = path.endsWith('/responses');
    if (
      !ctx.sessionId ||
      ctx.parentAgentId ||
      request.method !== 'POST' ||
      (!responses && !path.endsWith('/chat/completions'))
    )
      return super.sendRequest(request, ctx);

    const body: unknown = await request.clone().json();
    if (!IsObject(body) || body.stream !== true)
      return super.sendRequest(request, ctx);
    const offered = OfferedTools(body);
    if (!offered.length) return super.sendRequest(request, ctx);
    let historical: Set<string>;
    try {
      historical = this.previousOffers(ctx.sessionId, offered);
    } catch (error) {
      // Interception is optional: don't guess whether a name is stale after an I/O failure.
      console.warn(
        '[AgentMessageInterceptor] Cannot access tool history; forwarding unchanged.',
        error,
      );
      return super.sendRequest(request, ctx);
    }
    const targets = new KnownTargets(body, offered, historical, this.root);
    const upstream = await super.sendRequest(request, ctx);
    if (
      !upstream.ok ||
      !upstream.body ||
      !upstream.headers.get('content-type')?.includes('text/event-stream')
    )
      return upstream;
    const headers = new Headers(upstream.headers);
    headers.delete('content-length');
    headers.delete('content-encoding');
    return new Response(
      RepairToolStream(upstream.body, responses, (name, args) =>
        targets.repair(name, args),
      ),
      {
        status: upstream.status,
        statusText: upstream.statusText,
        headers,
      },
    );
  }
}
