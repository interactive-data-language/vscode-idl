import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

import type { IDocsParserInput } from '../docs-parser-config.interface';
import { ParsedToGlobal } from './parsed-to-global';
import { ReplaceLinks } from './replace-links';

describe('installation-aware HTML parsing', () => {
  let root: string;

  function MakeInput(
    module: 'envi-dl' | 'envi' | 'idl',
    name: string,
  ): IDocsParserInput {
    const idlDir = join(root, module, 'IDL');
    const onlineHelpDir = join(idlDir, 'help', 'online_help');
    const helpDir = join(onlineHelpDir, 'Subsystems');
    const subsystem = module === 'idl' ? 'idl' : 'envi';
    mkdirSync(join(helpDir, subsystem), { recursive: true });
    return {
      module,
      installation: module,
      catalog: 'help\\catalog.xml',
      subsystem,
      context: { idlDir, onlineHelpDir, helpDir, source: module },
      routines: [
        { name, type: 'p', source: module, link: `/${subsystem}/Shared.htm` },
      ],
    };
  }

  function SaveHTML(
    input: IDocsParserInput,
    filename: string,
    content: string,
  ): void {
    writeFileSync(
      join(input.context.helpDir, input.subsystem, filename),
      `<html><body><div role="main">${content}</div></body></html>`,
    );
  }

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'idl-docs-context-'));
  });

  it('matches IDL task names to their unprefixed HTML headings', async () => {
    const input = MakeInput('idl', 'IDLExampleTask');
    input.routines[0].type = 'f';
    SaveHTML(
      input,
      'Shared.htm',
      '<h1>Example Task</h1><p>IDL task documentation.</p>',
    );
    const globals = await ParsedToGlobal([input]);
    expect(
      globals.find((token) => token.name === 'idlexampletask')?.meta.docs,
    ).toContain('IDL task documentation');
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it('does not reuse same-named HTML across installations or parsing runs', async () => {
    const latest = MakeInput('envi', 'LatestRoutine');
    const older = MakeInput('envi-dl', 'OlderRoutine');
    SaveHTML(
      latest,
      'Shared.htm',
      '<h1>LatestRoutine</h1><p>Latest documentation.</p>',
    );
    SaveHTML(
      older,
      'Shared.htm',
      '<h1>OlderRoutine</h1><p>Older documentation.</p>',
    );
    const globals = await ParsedToGlobal([latest, older]);
    expect(
      globals.find((token) => token.name === 'latestroutine')?.meta.docs,
    ).toContain('Latest documentation');
    expect(
      globals.find((token) => token.name === 'olderroutine')?.meta.docs,
    ).toContain('Older documentation');
    expect(
      globals.find((token) => token.name === 'olderroutine')?.meta.source,
    ).toBe('envi-dl');

    SaveHTML(
      older,
      'Shared.htm',
      '<h1>OlderRoutine</h1><p>Refreshed documentation.</p>',
    );
    const refreshed = await ParsedToGlobal([older]);
    expect(
      refreshed.find((token) => token.name === 'olderroutine')?.meta.docs,
    ).toContain('Refreshed documentation');
  });

  it('retains installation and module ownership for methods discovered in HTML', async () => {
    const input = MakeInput('envi-dl', 'ExampleClass');
    input.routines[0].type = 'f';
    SaveHTML(
      input,
      'Shared.htm',
      '<h1>ExampleClass</h1><p>Example class.</p><h2>Methods</h2><p><a href="Method.htm">SomeMethod</a></p>',
    );
    SaveHTML(
      input,
      'Method.htm',
      '<h1>SomeMethod</h1><p>Discovered method documentation.</p><h2>Syntax</h2><p>result = self.SomeMethod()</p>',
    );
    const globals = await ParsedToGlobal([input]);
    const method = globals.find(
      (token) => token.name === 'exampleclass::somemethod',
    );
    expect(method?.meta.source).toBe('envi-dl');
    expect(method?.meta.docs).toContain('Discovered method documentation');
  });

  it('normalizes documentation and image links using the selected installation', () => {
    const input = MakeInput('envi-dl', 'Example');
    const folder = join(input.context.helpDir, 'envi');
    writeFileSync(join(folder, 'Image.png'), '');
    SaveHTML(input, 'Linked.htm', '<h1>Linked</h1>');
    expect(ReplaceLinks('[Linked](Linked.htm)', folder, input.context)).toBe(
      '[Linked](IDL_DOCS/../Subsystems/envi/Linked.htm)',
    );
    expect(ReplaceLinks('![Image](Image.png)', folder, input.context)).toBe(
      '![Image](IDL_DIR/help/online_help/Subsystems/envi/Image.png)',
    );
  });

  it('loads linked property documentation from the selected installation', async () => {
    const input = MakeInput('envi-dl', 'ExampleProperties');
    input.routines[0].type = 'f';
    SaveHTML(
      input,
      'Shared.htm',
      '<h1>ExampleProperties</h1><p>Example class.</p><h2>Properties</h2><p><a href="Props.htm">ExampleProperties</a></p><h2>Version History</h2>',
    );
    SaveHTML(
      input,
      'Props.htm',
      '<h1>ExampleProperties</h1><h3 class="Property">VALUE</h3><p>A string from the selected installation.</p>',
    );
    const globals = await ParsedToGlobal([input]);
    const structure = globals.find(
      (token) => token.name === 'exampleproperties' && token.type === 's',
    );
    expect(structure?.meta.source).toBe('envi-dl');
    expect(structure?.meta).toEqual(
      expect.objectContaining({
        props: expect.objectContaining({
          value: expect.objectContaining({
            docs: expect.stringContaining('selected installation'),
          }),
        }),
      }),
    );
  });
});
