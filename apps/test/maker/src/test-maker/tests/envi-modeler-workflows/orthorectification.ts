import type { IAutoENVIModelerTest } from '../../tests.interface';

export const AUTO_ENVI_MODELER_TEST_ORTHORECTIFICATION: IAutoENVIModelerTest = {
  suiteName: 'Generic orthorectification workflow',
  fileName: 'orthorectification.spec.ts',
  tests: [
    {
      name: 'for the happy path',
      nodes: [
        {
          id: 'inputs',
          type: 'inputparameters',
          parameters: [
            {
              parameterName: 'input_raster',
              displayName: 'Input Raster',
              description: 'RPC-based raster to orthorectify',
              type: 'ENVIRaster',
            },
            {
              parameterName: 'dem_raster',
              displayName: 'DEM Raster',
              description: 'Digital elevation model for terrain correction',
              type: 'ENVIRaster',
            },
          ],
        },
        {
          id: 'ortho',
          type: 'task',
          taskName: 'RPCOrthorectification',
          comment:
            'Remove terrain-induced distortions using RPC metadata and DEM',
        },
        {
          id: 'outputs',
          type: 'outputparameters',
        },
      ],
      edges: [
        {
          from: 'inputs',
          fromParameters: ['input_raster'],
          to: 'ortho',
          toParameters: ['input_raster'],
        },
        {
          from: 'inputs',
          fromParameters: ['dem_raster'],
          to: 'ortho',
          toParameters: ['dem_raster'],
        },
        {
          from: 'ortho',
          fromParameters: ['output_raster'],
          to: 'outputs',
          toParameters: [''],
        },
      ],
    },
  ],
};
