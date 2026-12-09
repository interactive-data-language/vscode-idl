import { TaskToGlobalToken } from '@idl/parsing/tasks';
import {
  type GlobalFunctionToken,
  type GlobalStructureToken,
  IDL_ANY_TYPE,
  IDL_LONG_TYPE,
  IDL_STRING_TYPE,
  type IGlobalIndexedToken,
} from '@idl/types/idl-data-types';
import type { ENVITask, ENVITaskSchemaVersion } from '@idl/types/tasks';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

import type { IDocsParserInput } from '../docs-parser-config.interface';
import { SetTaskTypes } from './set-task-types';

describe('module-specific task enrichment', () => {
  it("uses each module's selected installation for same-named task definitions", async () => {
    const root = mkdtempSync(join(tmpdir(), 'idl-docs-tasks-'));
    try {
      const inputs: IDocsParserInput[] = [];
      const structures: IGlobalIndexedToken<GlobalStructureToken>[] = [];
      const functions: IGlobalIndexedToken<GlobalFunctionToken>[] = [];
      for (const module of ['envi', 'envi-dl'] as const) {
        const enviDir = join(root, module);
        const idlDir = join(enviDir, 'IDL');
        mkdirSync(idlDir, { recursive: true });
        const task: ENVITask<ENVITaskSchemaVersion> = {
          name: 'Example',
          schema: 'envitask_3.0',
          base_class: 'ENVITask',
          routine: 'Example',
          display_name: `${module} example`,
          parameters: [
            {
              name: 'INPUT',
              display_name: 'Input',
              type: module === 'envi' ? 'Long' : 'String',
              required: module === 'envi',
              direction: 'input',
            },
          ],
        };
        writeFileSync(join(enviDir, 'Example.task'), JSON.stringify(task));
        writeFileSync(
          join(idlDir, 'Example.task'),
          JSON.stringify({
            ...task,
            display_name: 'Conflicting IDL directory task',
            parameters: [{ ...task.parameters[0], type: 'Double' }],
          }),
        );
        inputs.push({
          module,
          installation: module,
          catalog: 'catalog.xml',
          subsystem: module,
          routines: [],
          context: {
            idlDir,
            onlineHelpDir: join(idlDir, 'help', 'online_help'),
            helpDir: join(idlDir, 'help', 'online_help', 'Subsystems'),
            source: module,
          },
        });
        const tokens = TaskToGlobalToken(task);
        tokens.structure.meta.source = module;
        tokens.structure.meta.props.input.type = IDL_ANY_TYPE;
        tokens.function.meta.source = module;
        tokens.function.meta.docs = `${module} documentation`;
        structures.push(tokens.structure);
        functions.push(tokens.function);
      }

      await SetTaskTypes([...structures, ...functions], inputs);

      expect(structures[0].meta.props.input.type).toEqual(IDL_LONG_TYPE);
      expect(structures[0].meta.props.input.req).toBe(true);
      expect(structures[0].meta.readableName).toBe('envi example');
      expect(structures[1].meta.props.input.type).toEqual(IDL_STRING_TYPE);
      expect(structures[1].meta.props.input.req).toBe(false);
      expect(structures[1].meta.readableName).toBe('envi-dl example');
      expect(functions[0].meta.docs).toContain('envi documentation');
      expect(functions[1].meta.docs).toContain('envi-dl documentation');
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
