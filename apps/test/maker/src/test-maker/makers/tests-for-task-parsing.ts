import { GetExtensionPath } from '@idl/idl/files';
import { ResetGlobalDisplayNames } from '@idl/parsing/index';
import { TaskToGlobalToken } from '@idl/parsing/tasks';
import { LoadTask } from '@idl/schemas/tasks';
import type { IGlobalsToTrack } from '@idl/types/tasks';
import { writeFileSync } from 'fs';
import { readFile } from 'fs/promises';
import { join } from 'path';

import type { ITaskParsingTest } from '../tests.interface';

/**
 * Generates task token tests with independent checks for explicit file extensions.
 */
export async function TestsForTaskParsing(
  name: string,
  tests: ITaskParsingTest[],
  uri = join(process.cwd(), 'tokens.ts'),
): Promise<void> {
  // track our strings
  const strings: string[] = [];

  // add imports
  strings.push(`import { GetExtensionPath } from '@idl/idl/files';`);
  strings.push(`import { ResetGlobalDisplayNames } from '@idl/parsing/index';`);
  strings.push(`import { TaskToGlobalToken } from '@idl/parsing/tasks';`);
  strings.push(`import { LoadTask } from '@idl/schemas/tasks';`);
  strings.push(`import { IGlobalsToTrack } from '@idl/types/tasks';`);
  strings.push(``);

  // add the basic code for our test
  strings.push(`describe(\`[auto generated] ${name}\`, () => {`);

  // process each test
  for (let i = 0; i < tests.length; i++) {
    // extract information about our test
    const test = tests[i];
    const testName = test.name;
    strings.push(`  it(\`[auto generated] ${testName}\`, async () => {`);

    // get fully-qualified filepath
    const filepath = GetExtensionPath(test.file);

    // specify file and index
    strings.push(`    // specify reference filepath`);
    strings.push(`    const filepath = GetExtensionPath('${test.file}')`);
    strings.push(``);

    // reset global display names
    ResetGlobalDisplayNames();

    // load our task
    const content = await readFile(filepath, 'utf-8');
    const task = await LoadTask(filepath, content);

    // convert to global tokens
    const global: IGlobalsToTrack = TaskToGlobalToken(task);

    strings.push(`    // reset global display names`);
    strings.push(`    ResetGlobalDisplayNames();`);
    strings.push(``);

    strings.push(`    // load our task`);
    strings.push(`    const task = await LoadTask(filepath);`);
    strings.push(``);

    strings.push(`    const actual = TaskToGlobalToken(task);`);
    strings.push('');

    // Read expectations from the file so regeneration cannot hide lost extensions.
    const source: { parameters?: Record<string, unknown>[] } =
      JSON.parse(content);
    for (const parameter of source.parameters ?? []) {
      const param = Object.fromEntries(
        Object.entries(parameter).map(([key, value]) => [
          key.toLowerCase(),
          value,
        ]),
      );
      if (typeof param.auto_extension !== 'string') {
        continue;
      }

      const path = [String(param.name).toLowerCase(), 'type', 0];
      if (/array$|\[.*\]$/i.test(String(param.type))) {
        path.push('args', 0, 0);
      }
      path.push('meta', 'autoExtension');
      strings.push(
        `    expect(actual.structure.meta.props).toHaveProperty(${JSON.stringify(path)}, ${JSON.stringify(param.auto_extension)});`,
      );
    }

    strings.push(`    // define expected global tokens`);
    strings.push(
      `    const expected: IGlobalsToTrack = ${JSON.stringify(global)}`,
    );
    strings.push('');

    // verify results
    strings.push('    // verify results');
    strings.push('    expect(actual).toEqual(expected);');
    strings.push('');

    strings.push('  })');
    strings.push(``);
  }

  // close
  strings.push(`});`);
  strings.push(``);

  // write to disk
  writeFileSync(uri, strings.join('\n'));
}
