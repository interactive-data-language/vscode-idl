import type { IAutoENVIModelerTest } from '../../tests.interface';

export const AUTO_ENVI_MODELER_TEST_ADD_AGGREGATORS: IAutoENVIModelerTest = {
  suiteName: 'Add aggregators',
  fileName: 'aggregator.1.spec.ts',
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
              parameterName: 'input_raster1',
              displayName: 'First Input Raster',
              description: 'First raster for image intersection',
              type: 'ENVIRaster',
            },
            {
              parameterName: 'input_raster2',
              displayName: 'Second Input Raster',
              description: 'Second raster for image intersection',
              type: 'ENVIRaster',
            },
          ],
        },
        {
          id: 'intersection_task',
          type: 'task',
          displayName: 'Image Intersection',
          taskName: 'ImageIntersection',
          comment: 'Finds the overlapping area between two input rasters',
        },
        {
          id: 'layerstack_task',
          type: 'task',
          displayName: 'Build Layer Stack',
          taskName: 'BuildLayerStack',
          comment:
            'Stacks the two intersection results into a single multi-band raster',
        },
        {
          id: 'output_params',
          type: 'outputparameters',
          displayName: 'Output Parameters',
        },
      ],
      edges: [
        {
          from: 'input_params',
          fromParameters: ['input_raster1'],
          to: 'intersection_task',
          toParameters: ['input_raster1'],
        },
        {
          from: 'input_params',
          fromParameters: ['input_raster2'],
          to: 'intersection_task',
          toParameters: ['input_raster2'],
        },
        {
          from: 'intersection_task',
          fromParameters: ['output_raster1', 'output_raster2'],
          to: 'layerstack_task',
          toParameters: ['input_rasters'],
        },
        {
          from: 'layerstack_task',
          fromParameters: ['output_raster'],
          to: 'output_params',
          toParameters: [''],
        },
      ],
    },
  ],
};
