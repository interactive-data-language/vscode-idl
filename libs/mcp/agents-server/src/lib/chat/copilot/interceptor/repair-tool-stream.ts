import { IsObject, type KnownTargets, ParseJSON } from './known-targets';

type Frame = Record<string, unknown>;
type Repair = KnownTargets['repair'];

/** Bound the part of a provider response delayed by an incomplete tool call. */
const MAX_BUFFER = 1024 * 1024;
function Data(frame: string): string {
  return frame.split(/\r?\n/).filter(line => line.startsWith('data:'))
    .map(line => line.replace(/^data: ?/, ''))
    .join('\n');
}

function Encode(frame: string, value: Frame): string {
  let first = true;
  return frame.replace(/^data:[^\r\n]*(?:\r?\n)/gm, (line) => {
    if (!first) return '';
    first = false;
    return `data: ${JSON.stringify(value)}${line.endsWith('\r\n') ? '\r\n' : '\n'}`;
  });
}

interface IEvent {
  raw: string;
  value?: Frame;
  changed?: boolean;
}

async function RepairResponses(events: IEvent[], repair: Repair) {
  const completed = events[events.length - 1].value?.response;
  if (!IsObject(completed) || !Array.isArray(completed.output)) return;
  for (const item of completed.output) {
    if (
      !IsObject(item) ||
      item.type !== 'function_call' ||
      item.namespace ||
      typeof item.id !== 'string' ||
      typeof item.name !== 'string' ||
      typeof item.arguments !== 'string'
    )
      continue;
    const fix = await repair(item.name, item.arguments);
    if (fix.name === item.name && fix.args === item.arguments) continue;
    const argsChanged = fix.args !== item.arguments;
    let firstDelta = true;
    for (const e of events) {
      const ev = e.value;
      if (!ev) continue;
      if (
        IsObject(ev.item) &&
        ev.item.id === item.id &&
        ev.item.type === 'function_call'
      ) {
        e.changed = true;
        ev.item.name = fix.name;
        if (ev.type === 'response.output_item.done')
          ev.item.arguments = fix.args;
        else if (argsChanged) ev.item.arguments = '';
      } else if (
        argsChanged &&
        ev.item_id === item.id &&
        ev.type === 'response.function_call_arguments.delta'
      ) {
        e.changed = true;
        ev.delta = firstDelta ? fix.args : '';
        firstDelta = false;
      } else if (
        argsChanged &&
        ev.item_id === item.id &&
        ev.type === 'response.function_call_arguments.done'
      ) {
        e.changed = true;
        ev.arguments = fix.args;
        if ('name' in ev) ev.name = fix.name;
      } else if (
        ev.item_id === item.id &&
        ev.type === 'response.function_call_arguments.done' &&
        'name' in ev
      ) {
        e.changed = true;
        ev.name = fix.name;
      }
    }
    item.name = fix.name;
    item.arguments = fix.args;
    events[events.length - 1].changed = true;
  }
}

async function RepairCompletions(events: IEvent[], repair: Repair) {
  const calls = new Map<number, { fn: Frame; event: IEvent }[]>();
  for (const e of events) {
    if (!e.value) continue;
    const choices = e.value.choices;
    // The agents server requests a single choice. Never combine different choices.
    if (!Array.isArray(choices) || choices.length > 1) return;
    const choice = choices[0];
    if (!choice) continue;
    if (choice.index !== 0 || !IsObject(choice.delta)) return;
    const tools = choice.delta.tool_calls;
    if (!Array.isArray(tools)) continue;
    for (const tool of tools) {
      if (
        !IsObject(tool) ||
        typeof tool.index !== 'number' ||
        (tool.type && tool.type !== 'function')
      )
        return;
      if (!IsObject(tool.function)) continue;
      let parts = calls.get(tool.index);
      if (!parts) {
        parts = [];
        calls.set(tool.index, parts);
      }
      parts.push({fn: tool.function, event: e});
    }
  }
  for (const parts of calls.values()) {
    const names = parts.filter(({fn}) => typeof fn.name === 'string');
    const args = parts.filter(({fn}) => typeof fn.arguments === 'string');
    const name = names.map(({fn}) => fn.name).join('');
    const text = args.map(({fn}) => fn.arguments).join('');
    if (!name) continue;
    const fix = await repair(name, text);
    if (fix.name !== name)
      names.forEach(({fn, event}, i) => {
        event.changed = true;
        fn.name = i === 0 ? fix.name : '';
      });
    if (fix.args !== text)
      args.forEach(({fn, event}, i) => {
        event.changed = true;
        fn.arguments = i === 0 ? fix.args : '';
      });
  }
}

/**
 * Keep original event order, call IDs, sequence numbers and provider metadata.
 * Stream immediately until a function call starts; commit changes only on a
 * successful completion. On truncation, error, or overflow replay the original.
 */
export function RepairToolStream(
  body: ReadableStream<Uint8Array>,
  responses: boolean,
  repair: Repair,
): ReadableStream<Uint8Array> {
  let buffer = '';
  let pending: IEvent[] = [];
  let length = 0;
  let bypass = false;
  function Drain(
    controller: TransformStreamDefaultController<string>,
  ) {
    for (const e of pending)
      controller.enqueue(e.changed && e.value ? Encode(e.raw, e.value) : e.raw);
    pending = [];
    length = 0;
  }
  const decoder = new TextDecoder();
  return body
    .pipeThrough(new TransformStream<Uint8Array, string>({
      transform(chunk, controller) { controller.enqueue(decoder.decode(chunk, { stream: true })); },
      flush(controller) { controller.enqueue(decoder.decode()); },
    }))
    .pipeThrough(
      new TransformStream<string, string>({
        async transform(chunk, controller) {
          if (bypass) {
            controller.enqueue(chunk);
            return;
          }
          buffer += chunk;
          let end: RegExpExecArray | null;
          while ((end = /\r?\n\r?\n/.exec(buffer)) !== null) {
            const n = end.index + end[0].length;
            const raw = buffer.slice(0, n);
            buffer = buffer.slice(n);
            const data = Data(raw);
            const parsed =
              data && data !== '[DONE]' ? ParseJSON(data) : undefined;
            const value = IsObject(parsed) ? parsed : undefined;
            const choices = value?.choices;
            const choice = Array.isArray(choices) ? choices[0] : undefined;
            const start = responses
              ? (IsObject(value?.item) &&
                  value.item.type === 'function_call') ||
                value?.type === 'response.completed'
              : Array.isArray(choice?.delta?.tool_calls);
            if (!pending.length && !start) {
              controller.enqueue(raw);
              continue;
            }
            pending.push({ raw, value });
            length += raw.length;
            if (length > MAX_BUFFER || (data && !value && data !== '[DONE]')) {
              bypass = true;
              break;
            }
            if (
              responses
                ? value?.type === 'response.completed'
                : choice?.finish_reason === 'tool_calls'
            ) {
              if (responses) await RepairResponses(pending, repair);
              else await RepairCompletions(pending, repair);
              Drain(controller);
            } else if (
              data === '[DONE]' ||
              choice?.finish_reason ||
              ['response.failed', 'response.incomplete', 'error'].includes(
                String(value?.type),
              )
            ) {
              Drain(controller);
            }
          }
          if (bypass || length + buffer.length > MAX_BUFFER) {
            bypass = true;
            Drain(controller);
            controller.enqueue(buffer);
            buffer = '';
          }
        },
        flush(controller) {
          Drain(controller);
          if (buffer) controller.enqueue(buffer);
        },
      }),
    )
    .pipeThrough(new TextEncoderStream());
}
