import { Logger } from '@idl/logger';
import type { IDLFrame } from '@idl/types/idl/idl-machine';
import { IDL_EVENT_LOOKUP } from '@idl/types/idl/idl-process';
import { ChildProcess } from 'child_process';
import { PassThrough } from 'stream';

import { IDLProcess } from '../idl-process.class';

describe('IDL Machine Unicode output', () => {
  it('preserves UTF-8 output split across chunks and applies newline flags', () => {
    const process = new IDLProcess(
      new Logger('test', false, () => undefined),
      '',
      '',
    );
    const child = new ChildProcess();
    const stdout = new PassThrough();
    child.stdout = stdout;
    process._machine.listen(child);

    const output: string[] = [];
    process.on(IDL_EVENT_LOOKUP.STANDARD_OUT, (text) => output.push(text));

    const text = '好 日本語 é Ã© 😀';
    const message = Buffer.from(
      JSON.stringify({
        jsonrpc: '2.0',
        method: 'tout',
        params: { s: text, f: 4 },
      }),
    );
    const split = message.indexOf(Buffer.from('好')) + 1;
    stdout.write(message.subarray(0, split));
    stdout.write(message.subarray(split));

    expect(output).toEqual([`${text}\n`]);
    expect(process.capturedOutput).toBe(`${text}\n`);
    expect(process._machine.stringifyOutput({ s: text, f: 2 })).toBe(
      `\n${text}`,
    );
    expect(process._machine.stringifyOutput({ s: text, f: 1 })).toBe(text);
  });

  it('preserves Unicode in debugger variable values', () => {
    const process = new IDLProcess(
      new Logger('test', false, () => undefined),
      '',
      '',
    );
    const frame: IDLFrame = {
      changes: 'self',
      file: '',
      level: 0,
      line: 0,
      name: '$MAIN$',
      variables: [
        {
          changes: 'self',
          children: [],
          common: false,
          dims: [],
          heap: false,
          index: 0,
          level: 1,
          name: 'TEXT',
          param: false,
          readOnly: true,
          scalar: true,
          settable: false,
          type: 7,
          value: "'好 日本語 é Ã© 😀'",
        },
      ],
    };

    expect(process._machine._mapVariables(frame)[0].description).toBe(
      "'好 日本語 é Ã© 😀'",
    );
  });
});
