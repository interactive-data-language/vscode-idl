import { GetExtensionPath } from '@idl/idl/files';
import { ResetGlobalDisplayNames } from '@idl/parsing/index';
import { TaskToGlobalToken } from '@idl/parsing/tasks';
import { LoadTask } from '@idl/schemas/tasks';
import type { IGlobalsToTrack } from '@idl/types/tasks';

describe(`[auto generated] Correctly parse URI parameters and set defaults`, () => {
  it(`[auto generated] envi`, async () => {
    // specify reference filepath
    const filepath = GetExtensionPath(
      'apps/test/idl/task-parsing/mtkmaskmanipulator.task',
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
        name: 'envimtkmaskmanipulatortask',
        pos: [0, 0, 0],
        meta: {
          display: 'ENVIMTKMaskManipulatorTask',
          source: 'user',
          docs: "\nTask that can be used to grow/shrink masks to fill holes, remove smaller clusters of pixels, and creat better region masking (i.e. water mask without boats shown in the water). This task uses the IDL routine morph_distance behind the scenes.\n\n### Syntax\n\n```idl\n;+\n; :Returns: ENVITask<MTKMaskManipulator>\n;-\nmyTask = ENVITask('MTKMaskManipulator')\n\n; set input parameters\nmyTask.input_raster = value\nmyTask.mask_value = value\nmyTask.actions = value\nmyTask.pixel_distance = value\nmyTask.n_iterations = value\nmyTask.output_raster_uri = value\n\n; run the task\nmyTask.execute\n\n; get output parameters\noutput_raster = myTask.output_raster\n\n```\n\n\n### Input Parameters\n\n- **input_raster**: ENVIRaster\n\n  The raster that you want to process.\n\n- **mask_value**: Long\n\n  If your image is not already a binary 1/0 mask, specify the pixel value that represents the pixels that you want to manipulate.\n\n- **actions**: Array\\<String\\>\n\n  Specify the actions that you want to perform on the mask. Each action will be performed in sequence on a tile to save the number of output files that are generated. Allowed actions are 'grow', 'shrink', 'grow-shrink', and 'shrink-grow'\n\n- **pixel_distance**: Array\\<UInt\\>\n\n  Specify the number of pixels that you want to manipulate your mask by on each iteration. Note that the total number of pixels that a mask will grow or shrink by is derived from PIXEL_DISTANCE*N_ITERATIONS. You can specify a single value for all actions, or a separate number of iterations for each action\n\n- **n_iterations**: Array\\<UInt\\>\n\n  The number of times each action will be performed on any given scene. You can specify a single value for all actions, or a separate number of iterations for each action.\n\n- **output_raster_uri**: String\n\n  Specify fully-qualified path for \"output_raster\".\n\n\n\n### Output Parameters\n\n- **output_raster**: ENVIRaster\n\n  A reference to the output raster that is produced.\n\n",
          private: false,
          returns: [
            {
              name: 'envimtkmaskmanipulatortask',
              display: 'ENVITask<mtkmaskmanipulator>',
              serialized: 'ENVITask<mtkmaskmanipulator>',
              args: [
                [
                  {
                    name: 'mtkmaskmanipulator',
                    display: 'mtkmaskmanipulator',
                    serialized: 'mtkmaskmanipulator',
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
        name: 'envimtkmaskmanipulatortask',
        pos: [0, 0, 0],
        meta: {
          display: 'ENVIMTKMaskManipulatorTask',
          source: 'user',
          docs: "Task that can be used to grow/shrink masks to fill holes, remove smaller clusters of pixels, and creat better region masking (i.e. water mask without boats shown in the water). This task uses the IDL routine morph_distance behind the scenes.\n\n\n### Properties\n\n- **input_raster**: ENVIRaster\n\n  The raster that you want to process.\n\n- **mask_value**: Long\n\n  If your image is not already a binary 1/0 mask, specify the pixel value that represents the pixels that you want to manipulate.\n\n- **actions**: Array\\<String\\>\n\n  Specify the actions that you want to perform on the mask. Each action will be performed in sequence on a tile to save the number of output files that are generated. Allowed actions are 'grow', 'shrink', 'grow-shrink', and 'shrink-grow'\n\n- **pixel_distance**: Array\\<UInt\\>\n\n  Specify the number of pixels that you want to manipulate your mask by on each iteration. Note that the total number of pixels that a mask will grow or shrink by is derived from PIXEL_DISTANCE*N_ITERATIONS. You can specify a single value for all actions, or a separate number of iterations for each action\n\n- **n_iterations**: Array\\<UInt\\>\n\n  The number of times each action will be performed on any given scene. You can specify a single value for all actions, or a separate number of iterations for each action.\n\n- **output_raster**: ENVIRaster\n\n  A reference to the output raster that is produced.\n\n- **output_raster_uri**: String\n\n  Specify fully-qualified path for \"output_raster\".\n\n",
          readableName: 'MTK Mask Manipulator',
          private: false,
          inherits: ['envitask'],
          docsLookup: {},
          props: {
            input_raster: {
              source: 'user',
              code: true,
              pos: [0, 0, 0],
              direction: 'in',
              private: false,
              display: 'input_raster',
              docs: 'The raster that you want to process.',
              type: [
                {
                  name: 'ENVIRaster',
                  display: 'ENVIRaster',
                  serialized: 'ENVIRaster',
                  args: [],
                  meta: {},
                },
              ],
              req: true,
            },
            mask_value: {
              source: 'user',
              code: true,
              pos: [0, 0, 0],
              direction: 'in',
              private: false,
              display: 'mask_value',
              docs: 'If your image is not already a binary 1/0 mask, specify the pixel value that represents the pixels that you want to manipulate.',
              type: [
                {
                  name: 'Long',
                  display: 'Long',
                  serialized: 'Long',
                  args: [],
                  meta: { default: 1 },
                },
              ],
              req: true,
            },
            actions: {
              source: 'user',
              code: true,
              pos: [0, 0, 0],
              direction: 'in',
              private: false,
              display: 'actions',
              docs: "Specify the actions that you want to perform on the mask. Each action will be performed in sequence on a tile to save the number of output files that are generated. Allowed actions are 'grow', 'shrink', 'grow-shrink', and 'shrink-grow'",
              type: [
                {
                  name: 'Array',
                  display: 'Array<String>',
                  serialized: 'Array<String>',
                  args: [
                    [
                      {
                        name: 'String',
                        display: 'String',
                        serialized: 'String',
                        args: [],
                        meta: {},
                      },
                    ],
                  ],
                  meta: { dimensions: ['*'] },
                },
              ],
              req: true,
            },
            pixel_distance: {
              source: 'user',
              code: true,
              pos: [0, 0, 0],
              direction: 'in',
              private: false,
              display: 'pixel_distance',
              docs: 'Specify the number of pixels that you want to manipulate your mask by on each iteration. Note that the total number of pixels that a mask will grow or shrink by is derived from PIXEL_DISTANCE*N_ITERATIONS. You can specify a single value for all actions, or a separate number of iterations for each action',
              type: [
                {
                  name: 'Array',
                  display: 'Array<UInt>',
                  serialized: 'Array<UInt>',
                  args: [
                    [
                      {
                        name: 'UInt',
                        display: 'UInt',
                        serialized: 'UInt',
                        args: [],
                        meta: { min: 1, default: 1 },
                      },
                    ],
                  ],
                  meta: { dimensions: ['*'] },
                },
              ],
              req: true,
            },
            n_iterations: {
              source: 'user',
              code: true,
              pos: [0, 0, 0],
              direction: 'in',
              private: false,
              display: 'n_iterations',
              docs: 'The number of times each action will be performed on any given scene. You can specify a single value for all actions, or a separate number of iterations for each action.',
              type: [
                {
                  name: 'Array',
                  display: 'Array<UInt>',
                  serialized: 'Array<UInt>',
                  args: [
                    [
                      {
                        name: 'UInt',
                        display: 'UInt',
                        serialized: 'UInt',
                        args: [],
                        meta: { min: 1, default: 1 },
                      },
                    ],
                  ],
                  meta: { dimensions: ['*'] },
                },
              ],
              req: true,
            },
            output_raster: {
              source: 'user',
              code: true,
              pos: [0, 0, 0],
              direction: 'out',
              private: false,
              display: 'output_raster',
              docs: 'A reference to the output raster that is produced.',
              type: [
                {
                  name: 'ENVIRaster',
                  display: 'ENVIRaster',
                  serialized: 'ENVIRaster',
                  args: [],
                  meta: {},
                },
              ],
              req: true,
            },
            output_raster_uri: {
              source: 'user',
              code: true,
              pos: [0, 0, 0],
              direction: 'in',
              private: false,
              display: 'output_raster_uri',
              docs: 'Specify fully-qualified path for "output_raster".',
              type: [
                {
                  name: 'String',
                  display: 'String',
                  serialized: 'String',
                  args: [],
                  meta: {
                    default: '!',
                    autoExtension: '.dat',
                    pairedParm: 'output_raster',
                    isUri: true,
                  },
                },
              ],
              req: false,
            },
          },
        },
      },
    };

    // verify results
    expect(actual).toEqual(expected);
  });
});
