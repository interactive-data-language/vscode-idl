import { GetExtensionPath } from '@idl/idl/files';
import { ResetGlobalDisplayNames } from '@idl/parsing/index';
import { TaskToGlobalToken } from '@idl/parsing/tasks';
import { LoadTask } from '@idl/schemas/tasks';
import type { IGlobalsToTrack } from '@idl/types/tasks';

describe(`[auto generated] Correctly parse task and make paired parameters`, () => {
  it(`[auto generated] envi`, async () => {
    // specify reference filepath
    const filepath = GetExtensionPath(
      'apps/test/idl/task-parsing/legacyoutputparameters.task',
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
        name: 'envilegacyoutputparameterstask',
        pos: [0, 0, 0],
        meta: {
          display: 'ENVILegacyOutputParametersTask',
          source: 'user',
          docs: '\nfoo\n\n### Syntax\n\n```idl\n;+\n; :Returns: ENVITask<LegacyOutputParameters>\n;-\nmyTask = ENVITask(\'LegacyOutputParameters\')\n\n; set input parameters\nmyTask.output_raster_uri = value\nmyTask.output_raster_array_uri = value\nmyTask.output_vector_uri = value\nmyTask.output_vector_array_uri = value\n\n; run the task\nmyTask.execute\n\n; get output parameters\noutput_raster = myTask.output_raster\noutput_raster_array = myTask.output_raster_array\noutput_vector = myTask.output_vector\noutput_vector_array = myTask.output_vector_array\n\n```\n\n\n### Input Parameters\n\n- **output_raster_uri**: String\n\n  Specify fully-qualified path for "output_raster".\n\n- **output_raster_array_uri**: Array\\<String\\>\n\n  Specify fully-qualified path for "output_raster_array".\n\n- **output_vector_uri**: String\n\n  Specify fully-qualified path for "output_vector".\n\n- **output_vector_array_uri**: Array\\<String\\>\n\n  Specify fully-qualified path for "output_vector_array".\n\n\n\n### Output Parameters\n\n- **output_raster**: ENVIRaster\n\n  foo\n\n- **output_raster_array**: Array\\<ENVIRaster\\>\n\n  foo\n\n- **output_vector**: ENVIVector\n\n  foo\n\n- **output_vector_array**: Array\\<ENVIVector\\>\n\n  foo\n\n',
          private: false,
          returns: [
            {
              name: 'envilegacyoutputparameterstask',
              display: 'ENVITask<legacyoutputparameters>',
              serialized: 'ENVITask<legacyoutputparameters>',
              args: [
                [
                  {
                    name: 'legacyoutputparameters',
                    display: 'legacyoutputparameters',
                    serialized: 'legacyoutputparameters',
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
        name: 'envilegacyoutputparameterstask',
        pos: [0, 0, 0],
        meta: {
          display: 'ENVILegacyOutputParametersTask',
          source: 'user',
          docs: 'foo\n\n\n### Properties\n\n- **output_raster**: ENVIRaster\n\n  foo\n\n- **output_raster_uri**: String\n\n  Specify fully-qualified path for "output_raster".\n\n- **output_raster_array**: Array\\<ENVIRaster\\>\n\n  foo\n\n- **output_raster_array_uri**: Array\\<String\\>\n\n  Specify fully-qualified path for "output_raster_array".\n\n- **output_vector**: ENVIVector\n\n  foo\n\n- **output_vector_uri**: String\n\n  Specify fully-qualified path for "output_vector".\n\n- **output_vector_array**: Array\\<ENVIVector\\>\n\n  foo\n\n- **output_vector_array_uri**: Array\\<String\\>\n\n  Specify fully-qualified path for "output_vector_array".\n\n',
          readableName: 'SARscape Geocoding and Radiometric Calibration',
          private: false,
          inherits: ['envitask'],
          docsLookup: {},
          props: {
            output_raster: {
              source: 'user',
              code: true,
              pos: [0, 0, 0],
              direction: 'out',
              private: false,
              display: 'output_raster',
              docs: 'foo',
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
            output_raster_array: {
              source: 'user',
              code: true,
              pos: [0, 0, 0],
              direction: 'out',
              private: false,
              display: 'output_raster_array',
              docs: 'foo',
              type: [
                {
                  name: 'Array',
                  display: 'Array<ENVIRaster>',
                  serialized: 'Array<ENVIRaster>',
                  args: [
                    [
                      {
                        name: 'ENVIRaster',
                        display: 'ENVIRaster',
                        serialized: 'ENVIRaster',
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
            output_raster_array_uri: {
              source: 'user',
              code: true,
              pos: [0, 0, 0],
              direction: 'in',
              private: false,
              display: 'output_raster_array_uri',
              docs: 'Specify fully-qualified path for "output_raster_array".',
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
                        meta: {
                          default: '!',
                          autoExtension: '.dat',
                          pairedParm: 'output_raster_array',
                          isUri: true,
                        },
                      },
                    ],
                  ],
                  meta: {},
                },
              ],
              req: false,
            },
            output_vector: {
              source: 'user',
              code: true,
              pos: [0, 0, 0],
              direction: 'out',
              private: false,
              display: 'output_vector',
              docs: 'foo',
              type: [
                {
                  name: 'ENVIVector',
                  display: 'ENVIVector',
                  serialized: 'ENVIVector',
                  args: [],
                  meta: {},
                },
              ],
              req: true,
            },
            output_vector_uri: {
              source: 'user',
              code: true,
              pos: [0, 0, 0],
              direction: 'in',
              private: false,
              display: 'output_vector_uri',
              docs: 'Specify fully-qualified path for "output_vector".',
              type: [
                {
                  name: 'String',
                  display: 'String',
                  serialized: 'String',
                  args: [],
                  meta: {
                    default: '!',
                    autoExtension: '.shp',
                    pairedParm: 'output_vector',
                    isUri: true,
                  },
                },
              ],
              req: false,
            },
            output_vector_array: {
              source: 'user',
              code: true,
              pos: [0, 0, 0],
              direction: 'out',
              private: false,
              display: 'output_vector_array',
              docs: 'foo',
              type: [
                {
                  name: 'Array',
                  display: 'Array<ENVIVector>',
                  serialized: 'Array<ENVIVector>',
                  args: [
                    [
                      {
                        name: 'ENVIVector',
                        display: 'ENVIVector',
                        serialized: 'ENVIVector',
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
            output_vector_array_uri: {
              source: 'user',
              code: true,
              pos: [0, 0, 0],
              direction: 'in',
              private: false,
              display: 'output_vector_array_uri',
              docs: 'Specify fully-qualified path for "output_vector_array".',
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
                        meta: {
                          default: '!',
                          autoExtension: '.shp',
                          pairedParm: 'output_vector_array',
                          isUri: true,
                        },
                      },
                    ],
                  ],
                  meta: {},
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
