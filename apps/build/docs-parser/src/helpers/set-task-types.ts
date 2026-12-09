import { TaskToMarkdown } from '@idl/parsing/syntax-tree';
import { TaskToGlobalToken } from '@idl/parsing/tasks';
import { LoadTask } from '@idl/schemas/tasks';
import { TASK_FILE_GLOB_PATTERN } from '@idl/shared/extension';
import {
  GLOBAL_DOCS_MODULES,
  GLOBAL_TOKEN_TYPES,
  type GlobalFunctionToken,
  type GlobalStructureToken,
  type GlobalTokens,
  type GlobalTokenSource,
  type IGlobalIndexedToken,
} from '@idl/types/idl-data-types';
import type { ParsedTask } from '@idl/types/tasks';
import glob from 'fast-glob';
import { basename, dirname, join } from 'path';

import type { IDocsParserInput } from '../docs-parser-config.interface';

/**
 * Processes all of our global tokens and properly sets the data type for task files
 */
export async function SetTaskTypes(
  global: GlobalTokens,
  inputs: IDocsParserInput[],
): Promise<void> {
  const taskDirBySource: Partial<Record<GlobalTokenSource, string>> = {};
  const byDirectory: {
    [key: string]: { [key: string]: ParsedTask };
  } = {};

  for (const input of inputs) {
    const definition = GLOBAL_DOCS_MODULES.find(
      (item) => item.module === input.module,
    );
    if (definition === undefined) {
      throw new Error(`Unknown task documentation module "${input.module}".`);
    }
    const taskDir =
      input.module === 'idl'
        ? input.context.idlDir
        : dirname(input.context.idlDir);
    for (const source of definition.sources) {
      taskDirBySource[source] = taskDir;
    }
    if (taskDir in byDirectory) {
      continue;
    }

    const taskFiles = (
      await glob(TASK_FILE_GLOB_PATTERN, {
        cwd: taskDir,
        // ENVI and IDL can have same-named tasks with different schemas.
        ignore:
          input.module === 'idl'
            ? []
            : [`${basename(input.context.idlDir)}/**`],
      })
    ).map((file) => join(taskDir, file));
    const byName: { [key: string]: ParsedTask } = {};
    for (const file of taskFiles) {
      // Some installed task files do not follow the schema.
      try {
        const task = await LoadTask(file);
        byName[task.name.toLowerCase().trim()] = task;
      } catch (err) {
        console.log(`Failed to load task: ${file}`);
        console.log(err);
      }
    }
    byDirectory[taskDir] = byName;
  }

  const taskFunctions: {
    [key: string]: IGlobalIndexedToken<GlobalFunctionToken>;
  } = {};

  // extract all tasks
  for (let i = 0; i < global.length; i++) {
    if (
      global[i].type === GLOBAL_TOKEN_TYPES.FUNCTION &&
      (global[i].name.startsWith('envi') || global[i].name.startsWith('idl')) &&
      global[i].name.endsWith('task')
    ) {
      taskFunctions[`${global[i].meta.source}:${global[i].name}`] = global[
        i
      ] as IGlobalIndexedToken<GlobalFunctionToken>;
    }
  }

  // process each token
  for (let i = 0; i < global.length; i++) {
    // check for structure
    if (global[i].type === GLOBAL_TOKEN_TYPES.STRUCTURE) {
      // save and type for easy access
      const globali = global[i] as IGlobalIndexedToken<GlobalStructureToken>;

      // get our name
      const name = globali.name;
      const taskDir = taskDirBySource[globali.meta.source];
      const byName = taskDir === undefined ? undefined : byDirectory[taskDir];

      // make sure we have a task
      if (
        (name.startsWith('envi') || name.startsWith('idl')) &&
        name.endsWith('task') &&
        name !== 'envitask' &&
        name !== 'idltask'
      ) {
        /** Get the name of the task */
        const taskName = name.substring(
          name.startsWith('envi') ? 4 : 3,
          name.length - 4,
        );

        // check if we have a match
        if (byName !== undefined && taskName in byName) {
          // get globals from task
          const taskGlobals = TaskToGlobalToken(byName[taskName]);

          // get first global, always structure from our routines
          const struct = taskGlobals.structure;

          // inherit tags
          globali.meta.tags = struct.meta.tags;

          // set human readable name
          globali.meta.readableName = struct.meta.readableName;

          // get properties
          const props = struct.meta?.props || {};

          // names of properties
          const names = Object.keys(props);

          // inherit types if the parameters are currently tracked
          for (let j = 0; j < names.length; j++) {
            if (names[j] in globali.meta.props) {
              globali.meta.props[names[j]].req = props[names[j]].req;
              globali.meta.props[names[j]].direction =
                props[names[j]].direction;
              globali.meta.props[names[j]].type = props[names[j]].type;
            }
          }

          // names of properties that we have tracked
          const trackedNames = Object.keys(globali.meta.props);

          // if a tracked property doesnt exist, then delete it
          for (let j = 0; j < trackedNames.length; j++) {
            if (!(trackedNames[j] in props)) {
              delete globali.meta.props[trackedNames[j]];
            }
          }
        }

        // check for matching task function
        const functionKey = `${globali.meta.source}:${name}`;
        if (functionKey in taskFunctions) {
          taskFunctions[functionKey].meta.docs = `${
            taskFunctions[functionKey].meta.docs
          }\n\n${TaskToMarkdown(
            {
              name: taskFunctions[functionKey].name,
              meta: taskFunctions[functionKey].meta,
              taskProperties: globali,
            },
            true,
          )}`;
        }
      }
    }
  }
}
