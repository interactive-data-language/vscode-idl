import type { IAutoENVIModelerTest } from '../../tests.interface';

export const AUTO_ENVI_MODELER_TEST_IMAGE_REGISTRATION: IAutoENVIModelerTest = {
  suiteName: 'Generic image registration workflow',
  fileName: 'image-registration.spec.ts',
  tests: [
    {
      name: 'for the happy path',
      nodes: [
        {
          id: 'inputs',
          type: 'inputparameters',
          parameters: [
            {
              parameterName: 'base_raster',
              displayName: 'Base Raster (Reference)',
              description: 'Reference image with accurate georeferencing',
              type: 'ENVIRaster',
            },
            {
              parameterName: 'warp_raster',
              displayName: 'Warp Raster',
              description: 'Image to be aligned to the base raster',
              type: 'ENVIRaster',
            },
          ],
        },
        {
          id: 'gen_tiepoints',
          type: 'task',
          taskName: 'GenerateTiePointsByCrossCorrelation',
          comment: 'Automatically match features between base and warp images',
        },
        {
          id: 'filter_tiepoints',
          type: 'task',
          taskName: 'FilterTiePointsByGlobalTransform',
          comment: 'Remove outlier tie points using global transform',
        },
        {
          id: 'register',
          type: 'task',
          taskName: 'ImageToImageRegistration',
          staticInput: {
            warping: 'Triangulation',
          },
          comment:
            'Warp the image to align with the base raster using Triangulation',
        },
        {
          id: 'outputs',
          type: 'outputparameters',
        },
      ],
      edges: [
        {
          from: 'inputs',
          fromParameters: ['base_raster'],
          to: 'gen_tiepoints',
          toParameters: ['input_raster1'],
        },
        {
          from: 'inputs',
          fromParameters: ['warp_raster'],
          to: 'gen_tiepoints',
          toParameters: ['input_raster2'],
        },
        {
          from: 'gen_tiepoints',
          fromParameters: ['output_tiepoints'],
          to: 'filter_tiepoints',
          toParameters: ['input_tiepoints'],
        },
        {
          from: 'filter_tiepoints',
          fromParameters: ['output_tiepoints'],
          to: 'register',
          toParameters: ['input_tiepoints'],
        },
        {
          from: 'register',
          fromParameters: ['output_raster'],
          to: 'outputs',
          toParameters: [''],
        },
      ],
    },
  ],
};
