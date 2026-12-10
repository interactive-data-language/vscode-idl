import { LogManager } from '@idl/logger';
import { IDL_INDEX_OPTIONS, IDLIndex } from '@idl/parsing/index';
import { GLOBAL_TOKEN_TYPES } from '@idl/types/idl-data-types';
import { DEFAULT_IDL_EXTENSION_CONFIG } from '@idl/vscode/extension-config';

import { MCPTaskRegistry } from '../mcp-task-registry.class';
import type { ITaskInformation } from '../mcp-task-registry.interface';
import { GetCleanDescription } from './get-clean-description';
import { GetTaskParametersContent } from './get-task-parameters-content';

IDL_INDEX_OPTIONS.IS_TEST = true;

/**
 * Upper bound for characters returned across all bundled tasks
 *
 * Guards against accidentally re-inflating the payload we send to LLMs. If
 * this fails because docs legitimately grew, bump it with a note about why.
 */
const MAX_TOTAL_CHARS = 1_500_000;

const logManager = new LogManager({
  alert: () => {
    // do nothing
  },
});
logManager.setInterceptor(() => {
  // do nothing
});

const index = new IDLIndex(logManager, 1, false);
index.loadGlobalTokens(DEFAULT_IDL_EXTENSION_CONFIG);

const registry = new MCPTaskRegistry({ logger: logManager, strict: false });
registry.registerTasksFromGlobalTokens(
  index.globalIndex.globalTokensByTypeByName[GLOBAL_TOKEN_TYPES.FUNCTION],
  index.globalIndex.globalTokensByTypeByName[GLOBAL_TOKEN_TYPES.STRUCTURE],
);

/** Payloads for every task, by task name */
const PAYLOADS: { [key: string]: string[] } = {};
for (const name of Object.keys(registry.getDescriptions(true))) {
  const detail = registry.getTaskDetail(name);
  if (detail !== undefined) {
    PAYLOADS[name] = GetTaskParametersContent(detail);
  }
}

describe('Task parameters returned to LLMs', () => {
  it('trims schema overhead and boilerplate', () => {
    const detail = registry.getTaskDetail('ISODataClassification');
    expect(detail).toBeDefined();

    const [input, output] = GetTaskParametersContent(
      detail as ITaskInformation,
    ).map((text) => JSON.parse(text));

    expect(input.$schema).toBeUndefined();
    expect(output.$schema).toBeUndefined();

    // top-level stays strict, nested factory objects don't repeat it
    expect(input.additionalProperties).toBe(false);
    expect(input.properties.input_raster.type).toBe('object');
    expect(input.properties.input_raster.additionalProperties).toBeUndefined();

    expect(input.description).toContain('ISODATA');
    expect(input.description).not.toContain('Inputs for running the tool');
    expect(output.description).toEqual('Outputs, never specify');
  });

  it('only strips example headings, not links to example anchors', () => {
    const description = GetCleanDescription(
      'See [Subsetting](a.htm#Example_Subset) first.\n\n### Example\n\n  e = envi()',
      false,
    );
    expect(description).toEqual('See Subsetting first.');
  });

  it('removes virtual raster boilerplate sentences', () => {
    const description = GetCleanDescription(
      'Applies a gain.\n\nThe virtual raster associated with this task is ENVIGainOffsetRaster.\n\nMore info.',
      false,
    );
    expect(description).toEqual('Applies a gain.\n\nMore info.');
  });

  it('does not include IDL example code for any task', () => {
    const withExamples = Object.keys(PAYLOADS).filter((name) =>
      /Task\.execute/i.test(PAYLOADS[name].join('')),
    );
    expect(withExamples).toEqual([]);
  });

  it('stays under the size budget for all tasks', () => {
    const total = Object.values(PAYLOADS).reduce(
      (sum, content) => sum + content.join('').length,
      0,
    );
    expect(Object.keys(PAYLOADS).length).toBeGreaterThan(300);
    expect(total).toBeLessThanOrEqual(MAX_TOTAL_CHARS);
  });
});
