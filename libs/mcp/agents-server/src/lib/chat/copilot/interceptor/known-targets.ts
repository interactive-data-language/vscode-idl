import { stat } from 'fs/promises';
import { posix, win32 } from 'path';

import { IDL_MCP_NAME } from '../copilot-chat-framework.interface';

type JsonObject = Record<string, unknown>;

/** JSON objects at the provider boundary have no trusted static schema. */
export function IsObject(value: unknown): value is JsonObject {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** Invalid model arguments and non-JSON tool outputs are not repair candidates. */
export function ParseJSON(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch (error) {
    if (error instanceof SyntaxError) return undefined;
    throw error;
  }
}

/** Only flat function tools can be called without a namespace. */
export function OfferedTools(body: JsonObject): string[] {
  const names = new Set<string>();
  for (const tool of Array.isArray(body.tools) ? body.tools : []) {
    if (!IsObject(tool) || tool.type !== 'function') continue;
    const fn = IsObject(tool.function) ? tool.function : tool;
    if (typeof fn.name === 'string') names.add(fn.name);
  }
  return [...names];
}

const MCP_PREFIX = `${IDL_MCP_NAME}-`;
const FILE_SEARCH = `${MCP_PREFIX}search-for-files`;
const READ_ONLY = new Set([
  'view',
  'glob',
  'grep',
  'web_fetch',
  FILE_SEARCH,
  ...[
    'get-idl-state',
    'get-routine-docs',
    'search-for-routine',
    'list-skills',
    'get-skill',
    'list-all-resources',
    'search-resources',
    'get-resource',
    'list-envi-tools',
    'get-envi-tool-parameters',
    'list-envi-tool-workflows',
    'get-envi-tool-workflow',
    'query-dataset-with-envi',
  ].map((name) => MCP_PREFIX + name),
]);

/** No output destinations, arbitrary nested objects, or WebSocket client inputs. */
const PATH_INPUTS = new Map<string, [string, 'file' | 'folder' | 'either']>([
  ['view', ['path', 'either']],
  [FILE_SEARCH, ['folderPath', 'folder']],
  [`${MCP_PREFIX}get-idl-state`, ['filePath', 'file']],
  [`${MCP_PREFIX}run-idl-file`, ['filePath', 'file']],
  [`${MCP_PREFIX}control-idl-debugger`, ['filePath', 'file']],
]);
const MAX_PATHS = 256;
const MAX_RESULT_PATHS = 64;

function CanonicalName(name: string): string {
  return name
    .replace(/([A-Z])([A-Z][a-z])/g, '$1_$2')
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .toLowerCase()
    .split(/[-_.]+/)
    .filter(Boolean)
    .sort()
    .join('|');
}

/** Only distances up to three matter (two edits plus the runner-up margin). */
function Distance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 3) return 4;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(
        row[j - 1] + 1,
        prev[j] + 1,
        prev[j - 1] + Number(a[i - 1] !== b[j - 1]),
      );
    }
    if (Math.min(...row) > 3) return 4;
    prev = row;
  }
  return prev[b.length];
}

function Closest<T>(
  input: string,
  choices: T[],
  key: (entry: T) => string,
): T | undefined {
  if (input.length < 4 || input.length > 255) return undefined;
  const ranked = choices
    .map((entry) => ({ entry, d: Distance(input, key(entry)) }))
    .sort((a, b) => a.d - b.d);
  const best = ranked[0];
  if (
    best &&
    best.d <= Math.min(2, Math.floor(input.length / 4)) &&
    (ranked[1]?.d ?? Infinity) - best.d >= 2
  )
    return best.entry;
  return undefined;
}

interface IPathRow {
  /** Absolute lexical spelling on the server (not a resolved symlink target). */
  path: string;
  source: 'user_input' | 'tool_result';
  ref: string;
}

function TextParts(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (!Array.isArray(value)) return [];
  return value
    .filter(IsObject)
    .filter((p) =>
      ['text', 'input_text', 'output_text'].includes(String(p.type)),
    )
    .map((p) => p.text)
    .filter((text): text is string => typeof text === 'string');
}

/** Recognize explicit path tokens, not arbitrary prose or runtime-injected XML blocks. */
function* UserPaths(text: string): Generator<string> {
  text = text.replace(/<current_datetime>[^<]*<\/current_datetime>/g, '');
  if (/<\/?[a-zA-Z_][\w:-]*(?:\s|>)/.test(text)) return;
  const tokens = /`([^`\r\n]+)`|"([^"\r\n]+)"|'([^'\r\n]+)'|([^\s,;(){}[\]<>"'`]+)/g;
  let match: RegExpExecArray | null;
  while ((match = tokens.exec(text)) !== null) {
    const path =
      match[1] ?? match[2] ?? match[3] ?? match[4].replace(/[.!?]+$/, '');
    if (/[\\/]/.test(path) || /^[\w.-]+\.[\w]{1,16}$/.test(path)) yield path;
  }
}

/** A known producer's complete file list only. Other tools' text is never mined. */
function ResultPaths(name: string, output: unknown): string[] | undefined {
  if (name !== 'glob' && name !== FILE_SEARCH) return undefined;
  if (IsObject(output)) {
    if (output.isError === true) return undefined;
    if (name === FILE_SEARCH && IsObject(output.structuredContent)) {
      output = output.structuredContent.paths;
    } else {
      output = output.content;
    }
  }
  if (
    name === FILE_SEARCH &&
    Array.isArray(output) &&
    output.every((p) => typeof p === 'string')
  )
    return output;
  const parts = TextParts(output);
  if (name === FILE_SEARCH) {
    // The runtime serializes legacy text and structuredContent together,
    // separated by a blank line. Accept only the producer's two exact shapes.
    const records = parts.join('\n\n').split(/\r?\n\r?\n/);
    if (records.length > 2) return undefined;
    const lists = records.map(text => {
      const parsed = ParseJSON(text);
      return IsObject(parsed) ? parsed.paths : parsed;
    });
    const paths = lists[0];
    if (!Array.isArray(paths) || !paths.every(p => typeof p === 'string')) return undefined;
    if (lists.length === 2 && JSON.stringify(paths) !== JSON.stringify(lists[1])) return undefined;
    return paths;
  }
  if (parts.length !== 1) return undefined;
  // The runtime's glob emits one fully qualified path per line, not snippets.
  return parts[0].trimEnd().split(/\r?\n/);
}

function Missing(error: unknown): boolean {
  return (
    IsObject(error) && (error.code === 'ENOENT' || error.code === 'ENOTDIR')
  );
}

/** A read-only view of the offered tools and traceable local inputs for one response. */
export class KnownTargets {
  private readonly paths = new Map<string, IPathRow>();
  /** Omitted rows can still be competitors. Only disqualify their extensions. */
  private readonly omittedExtensions = new Set<string>();
  private readonly fsPath: typeof posix;

  constructor(
    body: JsonObject,
    private readonly offered: string[],
    private readonly historical: ReadonlySet<string>,
    private readonly root: string,
    private readonly windows = process.platform === 'win32',
  ) {
    this.fsPath = windows ? win32 : posix;
    const calls = new Map<string, string>();
    const history = body.messages ?? body.input;
    if (!Array.isArray(history)) return;
    for (const [index, msg] of history.entries()) {
      if (!IsObject(msg)) continue;
      if (msg.role === 'user') {
        for (const part of TextParts(msg.content)) {
          for (const path of UserPaths(part))
            this.add(path, 'user_input', `message:${index}`);
        }
      } else if (
        msg.type === 'function_call' &&
        typeof msg.call_id === 'string' &&
        typeof msg.name === 'string' &&
        !msg.namespace
      ) {
        calls.set(msg.call_id, msg.name);
      } else if (msg.role === 'assistant' && Array.isArray(msg.tool_calls)) {
        for (const call of msg.tool_calls) {
          if (
            IsObject(call) &&
            typeof call.id === 'string' &&
            IsObject(call.function) &&
            typeof call.function.name === 'string'
          )
            calls.set(call.id, call.function.name);
        }
      } else if (msg.type === 'function_call_output' || msg.role === 'tool') {
        const id = msg.call_id ?? msg.tool_call_id;
        if (typeof id !== 'string') continue;
        const name = calls.get(id);
        if (!name) continue;
        const paths = ResultPaths(name, msg.output ?? msg.content);
        if (
          !paths ||
          !paths.every((p) => this.absolute(p) && this.fsPath.isAbsolute(p))
        )
          continue;
        for (const [i, path] of paths.entries()) {
          if (i < MAX_RESULT_PATHS) this.add(path, 'tool_result', id);
          else this.omitted(this.fsPath.extname(path).toLowerCase());
        }
      }
    }
  }

  /** Repair one complete call, leaving malformed arguments and ambiguous targets untouched. */
  async repair(
    name: string,
    args: string,
  ): Promise<{ name: string; args: string }> {
    let target = name;
    if (!this.offered.includes(name)) {
      if (this.historical.has(name)) {
        console.info('[AgentMessageInterceptor] Stale tool:', name);
        return { name, args };
      }
      const key = CanonicalName(name);
      const matches = this.offered.filter(
        (t) =>
          CanonicalName(t) === key ||
          (t.startsWith(MCP_PREFIX) &&
            CanonicalName(t.slice(MCP_PREFIX.length)) === key),
      );
      if (matches.length === 1) target = matches[0];
      else if (!matches.length) {
        const near = Closest(name.toLowerCase(), this.offered, (t) =>
          t.toLowerCase(),
        );
        if (near && READ_ONLY.has(near)) target = near;
      }
      if (target === name) return { name, args };
      console.info(
        '[AgentMessageInterceptor] Tool matched current offer:',
        target,
      );
    }
    const input = PATH_INPUTS.get(target);
    if (!input || !this.paths.size)
      return { name: target, args };
    const obj = ParseJSON(args);
    if (!IsObject(obj)) return { name: target, args };
    const [field, kind] = input;
    const value = obj[field];
    if (typeof value === 'string') {
      const original = this.absolute(value);
      const row = original && this.match(original, READ_ONLY.has(target));
      if (row && (await this.canReplace(original, row.path, kind))) {
        obj[field] = this.fsPath.isAbsolute(value)
          ? row.path
          : this.fsPath.relative(this.root, row.path);
        console.info(
          `[AgentMessageInterceptor] ${target}.${field} matched ${row.source}:`,
          row.ref,
        );
        args = JSON.stringify(obj);
      }
    }
    return { name: target, args };
  }

  private absolute(value: string): string | undefined {
    if (
      !value ||
      value.length > 4096 ||
      /[\x00-\x1f*?"<>|`]/.test(value) ||
      /(?:^|[\\/])\.\.(?:[\\/]|$)|^[~$]|:\/\/|[\\/]$/.test(value)
    )
      return undefined;
    if (this.windows) {
      if (
        /^(?:\\\\[.?]\\|[A-Za-z]:(?![\\/])|[\\/](?![\\/]))/.test(value) ||
        value.replace(/^[a-z]:/i, '').includes(':')
      )
        return undefined;
    } else if (/[\\:]/.test(value)) return undefined;
    return this.fsPath.resolve(this.root, value);
  }

  private omitted(extension: string) {
    if (this.omittedExtensions.size < MAX_PATHS) this.omittedExtensions.add(extension);
    else this.omittedExtensions.add('*');
  }

  private add(value: string, source: IPathRow['source'], ref: string) {
    const path = this.absolute(value);
    if (!path) return;
    if (this.paths.has(path)) {
      if (source === 'user_input') this.paths.set(path, { path, source, ref });
      return;
    }
    if (this.paths.size === MAX_PATHS) {
      const oldest = [...this.paths.values()].find(
        (p) => p.source === 'tool_result',
      );
      if (!oldest && source === 'tool_result') {
        this.omitted(this.fsPath.extname(path).toLowerCase());
        return;
      }
      const evicted = oldest?.path ?? this.paths.keys().next().value;
      this.omitted(this.fsPath.extname(evicted).toLowerCase());
      this.paths.delete(evicted);
    }
    this.paths.set(path, { path, source, ref });
  }

  private match(original: string, readOnly: boolean): IPathRow | undefined {
    const p = this.fsPath;
    if (this.paths.has(original) || this.omittedExtensions.has('*') ||
      this.omittedExtensions.has(p.extname(original).toLowerCase())) return undefined;
    const folded = original.toLowerCase();
    const rows = [...this.paths.values()];
    const same = rows.filter(
      (r) =>
        r.path.toLowerCase() === folded &&
        (readOnly || this.windows || p.dirname(r.path) === p.dirname(original)),
    );
    if (same.length) return same.length === 1 ? same[0] : undefined;
    if (!readOnly) return undefined;
    const name = p.parse(original);
    const ext = name.ext.toLowerCase();
    const siblings = rows.filter(
      (r) => p.extname(r.path).toLowerCase() === ext,
    );
    const parentKey = (s: string) => (this.windows ? s.toLowerCase() : s);
    const inRoot = (s: string) => {
      const rel = p.relative(this.root, s);
      return (
        !p.isAbsolute(rel) && rel !== '..' && !rel.startsWith(`..${p.sep}`)
      );
    };
    if (inRoot(original)) {
      const basename = siblings.filter(
        (r) => inRoot(r.path) && p.basename(r.path) === name.base,
      );
      if (basename.length)
        return basename.length === 1 ? basename[0] : undefined;
    }
    return Closest(
      name.name.toLowerCase(),
      siblings.filter(
        (r) => parentKey(p.dirname(r.path)) === parentKey(name.dir),
      ),
      (r) => p.parse(r.path).name.toLowerCase(),
    );
  }

  private async canReplace(
    original: string,
    target: string,
    kind: 'file' | 'folder' | 'either',
  ) {
    try {
      await stat(original);
      return false;
    } catch (error) {
      if (!Missing(error)) {
        console.warn(
          '[AgentMessageInterceptor] Cannot verify original path; keeping call.',
        );
        return false;
      }
    }
    try {
      const info = await stat(target);
      return (
        (kind !== 'folder' && info.isFile()) ||
        (kind !== 'file' && info.isDirectory())
      );
    } catch (error) {
      if (!Missing(error))
        console.warn(
          '[AgentMessageInterceptor] Cannot verify known target; keeping call.',
        );
      return false;
    }
  }
}
