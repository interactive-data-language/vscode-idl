import { GetExtensionPath } from '@idl/idl/files';
import { ResetGlobalDisplayNames } from '@idl/parsing/index';
import { TaskToGlobalToken } from '@idl/parsing/tasks';
import { LoadTask } from '@idl/schemas/tasks';
import type { IGlobalsToTrack } from '@idl/types/tasks';

describe(`[auto generated] Correctly parse task file`, () => {
  it(`[auto generated] idl`, async () => {
    // specify reference filepath
    const filepath = GetExtensionPath(
      'apps/test/idl/task-parsing/QueryTask.task',
    );

    // reset global display names
    ResetGlobalDisplayNames();

    // load our task
    const task = await LoadTask(filepath);

    const actual = TaskToGlobalToken(task);

    // define expected global tokens
    const expected: IGlobalsToTrack = {
      function: {
        type: 'f',
        name: 'idlquerytasktask',
        pos: [0, 0, 0],
        meta: {
          display: 'IDLQueryTaskTask',
          source: 'user',
          docs: "\nThis task returns a hash that describes the properties of an IDL task.\n\n### Syntax\n\n```idl\n;+\n; :Returns: IDLTask<QueryTask>\n;-\nmyTask = IDLTask('QueryTask')\n\n; set input parameters\nmyTask.task_name = value\n\n; run the task\nmyTask.execute\n\n; get output parameters\ndefinition = myTask.definition\n\n```\n\n\n### Input Parameters\n\n- **task_name**: String\n\n  The name of a task that will be queried for its definition.\n\n\n\n### Output Parameters\n\n- **definition**: idltaskinfo\n\n  An IDLTaskInfo hash that describes the properties of an IDL task.\n\n",
          private: false,
          returns: [
            {
              name: 'idlquerytasktask',
              display: 'IDLTask<querytask>',
              serialized: 'IDLTask<querytask>',
              args: [
                [
                  {
                    name: 'querytask',
                    display: 'querytask',
                    serialized: 'querytask',
                    args: [],
                    meta: {},
                  },
                ],
              ],
              meta: {},
            },
          ],
          args: {},
          kws: {},
          docsLookup: {},
          struct: [],
        },
      },
      structure: {
        type: 's',
        name: 'idlquerytasktask',
        pos: [0, 0, 0],
        meta: {
          display: 'IDLQueryTaskTask',
          readableName: 'Query Task',
          source: 'user',
          docs: 'This task returns a hash that describes the properties of an IDL task.\n\n\n### Properties\n\n- **task_name**: String\n\n  The name of a task that will be queried for its definition.\n\n- **definition**: idltaskinfo\n\n  An IDLTaskInfo hash that describes the properties of an IDL task.\n\n',
          private: false,
          inherits: ['idltask'],
          docsLookup: {},
          props: {
            task_name: {
              source: 'user',
              code: true,
              pos: [0, 0, 0],
              direction: 'in',
              private: false,
              display: 'task_name',
              readableName: 'Task Name',
              docs: 'The name of a task that will be queried for its definition.',
              type: [
                {
                  name: 'String',
                  display: 'String',
                  serialized: 'String',
                  args: [],
                  meta: {},
                },
              ],
              req: true,
            },
            definition: {
              source: 'user',
              code: true,
              pos: [0, 0, 0],
              direction: 'out',
              private: false,
              display: 'definition',
              readableName: 'Definition',
              docs: 'An IDLTaskInfo hash that describes the properties of an IDL task.',
              type: [
                {
                  name: 'idltaskinfo',
                  display: 'idltaskinfo',
                  serialized: 'idltaskinfo',
                  args: [],
                  meta: {},
                },
              ],
              req: true,
            },
          },
          tags: ['IDL', 'Task Processing'],
        },
      },
    };

    // verify results
    expect(actual).toEqual(expected);
  });
});
