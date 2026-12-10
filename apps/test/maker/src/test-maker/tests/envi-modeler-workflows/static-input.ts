import type { IAutoENVIModelerTest } from '../../tests.interface';

export const AUTO_ENVI_MODELER_TEST_STATIC_INPUT: IAutoENVIModelerTest = {
  suiteName: 'Parameters with static input',
  fileName: 'static-input.1.spec.ts',
  tests: [
    {
      name: 'for simple cases',
      nodes: [
        {
          id: 'input_params',
          type: 'inputparameters',
          displayName: 'Input Parameters',
          parameters: [
            {
              parameterName: 'input_raster',
              displayName: 'NBR Difference Raster',
              description:
                'Difference between pre-fire and post-fire Normalized Burn Ratio',
              type: 'ENVIRaster',
            },
          ],
          comment: 'NBR Difference Raster (decrease = burned area)',
        },
        {
          id: 'threshold',
          type: 'task',
          displayName: 'Detect Decrease Only',
          taskName: 'ChangeThresholdClassification',
          staticInput: { increase_threshold: 100, decrease_threshold: -0.1 },
          comment: 'Step 1: Automatic thresholding for decrease only',
        },
        {
          id: 'sieve',
          type: 'task',
          displayName: 'Remove Small Clumps',
          taskName: 'ClassificationSieving',
          staticInput: { minimum_size: 500 },
          comment: 'Step 2: Remove clumps ≤500 pixels',
        },
        {
          id: 'to_shapefile',
          type: 'task',
          displayName: 'Export Decrease Class',
          taskName: 'ClassificationToShapefile',
          staticInput: { export_classes: ['Decrease'] },
          comment: 'Step 4: Generate shapefile for Decrease class only',
        },
        {
          id: 'reproject',
          type: 'task',
          displayName: 'Reproject to Web Mercator',
          taskName: 'ReprojectVector',
          staticInput: {
            coord_sys: { factory: 'CoordSys', coord_sys_code: 3857 },
          },
          comment: 'Step 5: Reproject to EPSG:3857',
        },
        {
          id: 'smooth',
          type: 'task',
          displayName: 'Smooth Boundaries',
          taskName: 'SmoothVector',
          staticInput: { smooth_factor: 15 },
          comment: 'Step 6: Reduce complexity with factor 15',
        },
        {
          id: 'output_params',
          type: 'outputparameters',
          displayName: 'Final Outputs',
        },
        {
          id: 'view_shapefile',
          type: 'view',
          displayName: 'Display Result',
        },
      ],
      edges: [
        {
          from: 'input_params',
          fromParameters: ['input_raster'],
          to: 'threshold',
          toParameters: ['input_raster'],
        },
        {
          from: 'threshold',
          fromParameters: ['output_raster'],
          to: 'sieve',
          toParameters: ['input_raster'],
        },
        {
          from: 'sieve',
          fromParameters: ['OUTPUT_RASTER'],
          to: 'to_shapefile',
          toParameters: ['input_raster'],
        },
        {
          from: 'to_shapefile',
          fromParameters: ['output_vector'],
          to: 'reproject',
          toParameters: ['input_vector'],
        },
        {
          from: 'reproject',
          fromParameters: ['output_vector'],
          to: 'smooth',
          toParameters: ['input_vector'],
        },
        {
          from: 'smooth',
          fromParameters: ['output_vector'],
          to: 'output_params',
          toParameters: [''],
        },
        {
          from: 'smooth',
          fromParameters: ['output_vector'],
          to: 'view_shapefile',
          toParameters: ['input_vector'],
        },
      ],
    },
  ],
};
