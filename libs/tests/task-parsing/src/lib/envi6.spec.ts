import { GetExtensionPath } from '@idl/idl/files';
import { ResetGlobalDisplayNames } from '@idl/parsing/index';
import { TaskToGlobalToken } from '@idl/parsing/tasks';
import { LoadTask } from '@idl/schemas/tasks';
import type { IGlobalsToTrack } from '@idl/types/tasks';

describe(`[auto generated] Correctly parse task file`, () => {
  it(`[auto generated] envi`, async () => {
    // specify reference filepath
    const filepath = GetExtensionPath('apps/test/idl/task-parsing/foo.task');

    // reset global display names
    ResetGlobalDisplayNames();

    // load our task
    const task = await LoadTask(filepath);

    const actual = TaskToGlobalToken(task);

    expect(actual.structure.meta.props).toHaveProperty(
      ['output_geojson_uri', 'type', 0, 'meta', 'autoExtension'],
      '.geojson',
    );
    expect(actual.structure.meta.props).toHaveProperty(
      ['output_vector_uri', 'type', 0, 'meta', 'autoExtension'],
      '.whatever',
    );
    // define expected global tokens
    const expected: IGlobalsToTrack = {
      function: {
        type: 'f',
        name: 'envishipdetectiontask',
        pos: [0, 0, 0],
        meta: {
          display: 'ENVIShipDetectionTask',
          source: 'user',
          docs: "\nDetects ships in a variety of imagery sources. Imagery should have 1, 3 or more bands. For rasters with more than 3 bands, wavelength metadata is used to select the visual components of the image. If you don't have wavelength metadata, then use a spectral subset with this tool.\n\n### Syntax\n\n```idl\n;+\n; :Returns: ENVITask<ShipDetection>\n;-\nmyTask = ENVITask('ShipDetection')\n\n; set input parameters\nmyTask.input_raster = value\nmyTask.confidence_threshold = value\nmyTask.type = value\nmyTask.min_length_pixels = value\nmyTask.high_resolution_meters = value\nmyTask.low_resolution_meters = value\nmyTask.cutoff_length = value\nmyTask.output_geojson_uri = value\nmyTask.output_vector_uri = value\n\n; run the task\nmyTask.execute\n\n; get output parameters\noutput_vector = myTask.output_vector\n\n```\n\n\n### Input Parameters\n\n- **input_raster**: ENVIRaster\n\n  The raster to detect ships within\n\n- **confidence_threshold**: Double\n\n  Minimum confidence threshold for detected ships\n\n- **type**: 'mv' | 'mv-opt' | 'mv-new'\n\n  Which model we use\n\n- **min_length_pixels**: Float\n\n  Minimum length of reported ships which is adjusted based on the resolution of the iamgery.\n\n- **high_resolution_meters**: 0 | 0.3 | 0.4 | 0.5\n\n  The resolution of the raster for detecting small ships. Setting to 0 uses native resolution.\n\n- **low_resolution_meters**: 0.9 | 1 | 1.1\n\n  The resolution used for detecting large ships.\n\n- **cutoff_length**: Float\n\n  Maximum length of vessels for high/natural resolution of images\n\n- **output_geojson_uri**: String\n\n  The output file path for the ship GeoJSON\n\n- **output_vector_uri**: String\n\n  The output file path for the vector containing detected ships.\n\n\n\n### Output Parameters\n\n- **output_vector**: ENVIVector\n\n  A reference to the ENVIVector that is generated\n\n",
          private: false,
          returns: [
            {
              name: 'envishipdetectiontask',
              display: 'ENVITask<shipdetection>',
              serialized: 'ENVITask<shipdetection>',
              args: [
                [
                  {
                    name: 'shipdetection',
                    display: 'shipdetection',
                    serialized: 'shipdetection',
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
        name: 'envishipdetectiontask',
        pos: [0, 0, 0],
        meta: {
          display: 'ENVIShipDetectionTask',
          readableName: 'Ship Detection',
          source: 'user',
          docs: "Detects ships in a variety of imagery sources. Imagery should have 1, 3 or more bands. For rasters with more than 3 bands, wavelength metadata is used to select the visual components of the image. If you don't have wavelength metadata, then use a spectral subset with this tool.\n\n\n### Properties\n\n- **input_raster**: ENVIRaster\n\n  The raster to detect ships within\n\n- **confidence_threshold**: Double\n\n  Minimum confidence threshold for detected ships\n\n- **type**: 'mv' | 'mv-opt' | 'mv-new'\n\n  Which model we use\n\n- **min_length_pixels**: Float\n\n  Minimum length of reported ships which is adjusted based on the resolution of the iamgery.\n\n- **high_resolution_meters**: 0 | 0.3 | 0.4 | 0.5\n\n  The resolution of the raster for detecting small ships. Setting to 0 uses native resolution.\n\n- **low_resolution_meters**: 0.9 | 1 | 1.1\n\n  The resolution used for detecting large ships.\n\n- **cutoff_length**: Float\n\n  Maximum length of vessels for high/natural resolution of images\n\n- **output_geojson_uri**: String\n\n  The output file path for the ship GeoJSON\n\n- **output_vector_uri**: String\n\n  The output file path for the vector containing detected ships.\n\n- **output_vector**: ENVIVector\n\n  A reference to the ENVIVector that is generated\n\n",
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
              docs: 'The raster to detect ships within',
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
            confidence_threshold: {
              source: 'user',
              code: true,
              pos: [0, 0, 0],
              direction: 'in',
              private: false,
              display: 'confidence_threshold',
              docs: 'Minimum confidence threshold for detected ships',
              type: [
                {
                  name: 'Double',
                  display: 'Double',
                  serialized: 'Double',
                  args: [],
                  meta: { min: 0, max: 1, default: 0.25 },
                },
              ],
              req: true,
            },
            type: {
              source: 'user',
              code: true,
              pos: [0, 0, 0],
              direction: 'in',
              private: true,
              display: 'type',
              docs: 'Which model we use',
              type: [
                {
                  name: 'String',
                  display: 'String',
                  serialized: "'mv' | 'mv-opt' | 'mv-new'",
                  args: [],
                  meta: { default: 'mv' },
                  value: ['mv', 'mv-opt', 'mv-new'],
                },
              ],
              req: true,
            },
            min_length_pixels: {
              source: 'user',
              code: true,
              pos: [0, 0, 0],
              direction: 'in',
              private: true,
              display: 'min_length_pixels',
              docs: 'Minimum length of reported ships which is adjusted based on the resolution of the iamgery.',
              type: [
                {
                  name: 'Float',
                  display: 'Float',
                  serialized: 'Float',
                  args: [],
                  meta: { default: 15 },
                },
              ],
              req: false,
            },
            high_resolution_meters: {
              source: 'user',
              code: true,
              pos: [0, 0, 0],
              direction: 'in',
              private: true,
              display: 'high_resolution_meters',
              docs: 'The resolution of the raster for detecting small ships. Setting to 0 uses native resolution.',
              type: [
                {
                  name: 'Float',
                  display: 'Float',
                  serialized: '0 | 0.3 | 0.4 | 0.5',
                  args: [],
                  meta: { default: 0 },
                  value: ['0', '0.3', '0.4', '0.5'],
                },
              ],
              req: true,
            },
            low_resolution_meters: {
              source: 'user',
              code: true,
              pos: [0, 0, 0],
              direction: 'in',
              private: true,
              display: 'low_resolution_meters',
              docs: 'The resolution used for detecting large ships.',
              type: [
                {
                  name: 'Float',
                  display: 'Float',
                  serialized: '0.9 | 1 | 1.1',
                  args: [],
                  meta: { default: 0.9 },
                  value: ['0.9', '1', '1.1'],
                },
              ],
              req: true,
            },
            cutoff_length: {
              source: 'user',
              code: true,
              pos: [0, 0, 0],
              direction: 'in',
              private: true,
              display: 'cutoff_length',
              docs: 'Maximum length of vessels for high/natural resolution of images',
              type: [
                {
                  name: 'Float',
                  display: 'Float',
                  serialized: 'Float',
                  args: [],
                  meta: { default: 100 },
                },
              ],
              req: false,
            },
            output_geojson_uri: {
              source: 'user',
              code: true,
              pos: [0, 0, 0],
              direction: 'in',
              private: true,
              display: 'output_geojson_uri',
              docs: 'The output file path for the ship GeoJSON',
              type: [
                {
                  name: 'String',
                  display: 'String',
                  serialized: 'String',
                  args: [],
                  meta: { autoExtension: '.geojson', isUri: true },
                },
              ],
              req: false,
            },
            output_vector_uri: {
              source: 'user',
              code: true,
              pos: [0, 0, 0],
              direction: 'in',
              private: false,
              display: 'output_vector_uri',
              docs: 'The output file path for the vector containing detected ships.',
              type: [
                {
                  name: 'String',
                  display: 'String',
                  serialized: 'String',
                  args: [],
                  meta: {
                    autoExtension: '.whatever',
                    default: '!',
                    pairedParm: 'output_vector',
                    isUri: true,
                  },
                },
              ],
              req: true,
            },
            output_vector: {
              source: 'user',
              code: true,
              pos: [0, 0, 0],
              direction: 'out',
              private: false,
              display: 'output_vector',
              docs: 'A reference to the ENVIVector that is generated',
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
          },
        },
      },
    };

    // verify results
    expect(actual).toEqual(expected);
  });
});
