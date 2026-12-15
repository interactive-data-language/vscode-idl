import { mkdtempSync, mkdirSync, rmSync, unlinkSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

import { KnownTargets } from './known-targets';
import { RepairToolStream } from './repair-tool-stream';

describe('agent message interceptor', () => {
  let root: string;
  let target: string;
  const search = 'idl-mcp-search-for-files';
  const tools = [
    'view',
    'create',
    'todo-create',
    'glob',
    search,
    'idl-mcp-run-idl-file',
  ];
  const args = (path: string) => JSON.stringify({ path, limit: 4 });
  const snapshot = (history: unknown[], offered = tools, past: string[] = []) =>
    new KnownTargets({ input: history }, offered, new Set(past), root);
  const result = (paths: string[], name = 'glob') => [
    { type: 'function_call', name, call_id: 'g1', arguments: '{}' },
    { type: 'function_call_output', call_id: 'g1', output: paths.join('\n') },
  ];

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'known-targets-'));
    mkdirSync(join(root, 'src'));
    target = join(root, 'src', 'calibrate_utils.pro');
    writeFileSync(target, '');
    jest.spyOn(console, 'info').mockImplementation();
  });
  afterEach(() => {
    jest.restoreAllMocks();
    rmSync(root, { recursive: true, force: true });
  });

  it('distinguishes a stale name from a typo and never fuzzes mutation tools', async () => {
    const table = snapshot([], tools, ['vview']);
    const name = async (input: string) =>
      (await table.repair(input, '{}')).name;
    expect(await name('vview')).toBe('vview');
    expect(await name('vieww')).toBe('view');
    expect(await name('createTodo')).toBe('todo-create');
    expect(await name('todo-creat')).toBe('todo-creat');
    expect(await name('search_for_files')).toBe(search);
    expect(
      (await snapshot([], ['view', 'view2']).repair('vieww', '{}')).name,
    ).toBe('vieww');
  });

  it('repairs only traceable inputs, preserving extensions, existing paths, and other arguments', async () => {
    const typo = join('src', 'calibrte_utils.pro');
    const supplied = [{ role: 'user', content: `Read \`${target}\`` }];
    const table = snapshot(supplied);
    expect(await table.repair('vieww', args(typo))).toEqual({
      name: 'view',
      args: args(join('src', 'calibrate_utils.pro')),
    });
    for (const history of [
      [],
      [{ role: 'assistant', content: target }],
      result([target], 'view'),
      [
        {
          role: 'user',
          content: `<system_reminder>${target}</system_reminder>`,
        },
      ],
    ]) {
      expect((await snapshot(history).repair('view', args(typo))).args).toBe(
        args(typo),
      );
    }
    expect((await table.repair('view', args(typo + '.txt'))).args).toBe(
      args(typo + '.txt'),
    );
    expect((await table.repair('create', args(typo))).args).toBe(args(typo));
    writeFileSync(join(root, typo), '');
    expect((await table.repair('view', args(typo))).args).toBe(args(typo));
  });

  it('repairs a unique misplaced basename but not an ambiguous one or a client path', async () => {
    const wrong = args(join('wrong', 'calibrate_utils.pro'));
    const remote = 'idl-mcp-query-dataset-with-envi';
    const table = snapshot(result([target]), [...tools, remote]);
    expect((await table.repair('view', wrong)).args).toBe(
      args(join('src', 'calibrate_utils.pro')),
    );
    const clientInput = JSON.stringify({
      raster: { url: 'wrong/calibrate_utils.pro' },
    });
    expect((await table.repair(remote, clientInput)).args).toBe(clientInput);
    const second = join(root, 'calibrate_utils.pro');
    writeFileSync(second, '');
    expect(
      (await snapshot(result([target, second])).repair('view', wrong)).args,
    ).toBe(wrong);
  });

  it('does not resurrect a deleted target by replaying the old result', async () => {
    const history = result([target]);
    const typo = args(join(root, 'src', 'calibrate_util.pro'));
    expect((await snapshot(history).repair('view', typo)).args).toBe(
      args(target),
    );
    unlinkSync(target);
    expect((await snapshot(history).repair('view', typo)).args).toBe(typo);
  });

  it('does not infer uniqueness from an overflowing glob', async () => {
    const files = [
      target,
      ...Array.from({ length: 64 }, (_, i) => join(root, `${i}.txt`)),
      join(root, 'calibrate_utils.pro'),
    ];
    const typo = args(join(root, 'elsewhere', 'calibrate_utils.pro'));
    expect((await snapshot(result(files)).repair('view', typo)).args).toBe(
      typo,
    );
  });

  it('joins structured file-search results to their producing call in Completions history', async () => {
    const history = [
      {
        role: 'assistant',
        tool_calls: [{ id: 's1', function: { name: search } }],
      },
      { role: 'tool', tool_call_id: 's1', content: `${JSON.stringify([target])}\n\n${JSON.stringify({paths: [target]})}` },
    ];
    const table = new KnownTargets(
      { messages: history },
      tools,
      new Set(),
      root,
    );
    const typo = args(join(root, 'src', 'calibrat_utils.pro'));
    expect((await table.repair('view', typo)).args).toBe(args(target));
  });

  const sse = (obj: unknown) => `data: ${JSON.stringify(obj)}\r\n\r\n`;
  async function Stream(
    input: string,
    responses: boolean,
    table: KnownTargets,
  ) {
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        const bytes = new TextEncoder().encode(input);
        for (let i = 0; i < bytes.length; i += 13)
          controller.enqueue(bytes.slice(i, i + 13));
        controller.close();
      },
    });
    return new Response(
      RepairToolStream(body, responses, (n, a) => table.repair(n, a)),
    ).text();
  }

  it('rewrites all Responses representations, retaining metadata and incomplete streams', async () => {
    const original = args(join(root, 'src', 'calibrat_utils.pro'));
    const item = {
      type: 'function_call',
      id: 'f',
      call_id: 'c',
      name: 'vieww',
      arguments: original,
    };
    const events = [
      { type: 'response.output_item.added', item: { ...item, arguments: '' } },
      {
        type: 'response.function_call_arguments.delta',
        item_id: 'f',
        delta: original,
      },
      {
        type: 'response.function_call_arguments.done',
        item_id: 'f',
        arguments: original,
        name: item.name,
      },
      { type: 'response.output_item.done', item },
      { type: 'response.completed', response: { output: [item] } },
    ];
    const input = events.map(sse).join('');
    const table = snapshot(result([target]));
    const fixed = await Stream(input, true, table);
    const expected = events
      .map((e) =>
        sse(e)
          .replace(/vieww/g, 'view')
          .replace(/calibrat_utils\.pro/g, 'calibrate_utils.pro'),
      )
      .join('');
    expect(fixed).toBe(expected);
    const partial =
      events.slice(0, 3).map(sse).join('') + sse({ type: 'response.failed' });
    expect(await Stream(partial, true, table)).toBe(partial);
  });

  it('keeps interleaved Completions calls separate and preserves finish and usage chunks', async () => {
    const part = (index: number, fn: Record<string, string>) => ({
      index,
      function: fn,
    });
    const chunk = (tool_calls: unknown[]) =>
      sse({ choices: [{ index: 0, delta: { tool_calls } }] });
    const initial = chunk([
      part(1, { name: 'create', arguments: '{' }),
      part(0, { name: 'vi', arguments: '{' }),
    ]);
    const fragments = chunk([
      part(0, { name: 'eww', arguments: '"path":"calibrate_utils.pro"}' }),
      part(1, { name: 'Todo', arguments: '}' }),
    ]);
    const tail =
      sse({ choices: [{ index: 0, delta: {}, finish_reason: 'tool_calls' }] }) +
      sse({ choices: [], usage: { total_tokens: 7 } }) +
      'data: [DONE]\r\n\r\n';
    const table = snapshot(result([target]));
    const actual = await Stream(initial + fragments + tail, false, table);
    expect(actual).toBe(
      chunk([
        part(1, { name: 'todo-create', arguments: '{' }),
        part(0, {
          name: 'view',
          arguments: JSON.stringify({
            path: join('src', 'calibrate_utils.pro'),
          }),
        }),
      ]) +
        chunk([
          part(0, { name: '', arguments: '' }),
          part(1, { name: '', arguments: '}' }),
        ]) +
        tail,
    );
    expect(await Stream(initial + fragments, false, table)).toBe(
      initial + fragments,
    );
  });
});
