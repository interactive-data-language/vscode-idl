import type { IAutoENVIModelerTest } from '../../tests.interface';

/**
 * Automated tests for the "generic change detection workflow".
 *
 * Covers the happy-path spectral-angle-difference pipeline:
 *   ImageIntersection → SAMImageDifference → outputparameters
 */
export const AUTO_ENVI_MODELER_TEST_CHANGE_DETECTION: IAutoENVIModelerTest = {
  suiteName: 'Generic change detection workflow',
  fileName: 'change-detection.spec.ts',
  tests: [
    {
      name: 'for the happy path',
      nodes: [
        {
          id: 'inputs',
          type: 'inputparameters',
          parameters: [
            {
              parameterName: 'before_raster',
              displayName: 'Before Raster (Time 1)',
              description: 'Raster from the earlier time period',
              type: 'ENVIRaster',
            },
            {
              parameterName: 'after_raster',
              displayName: 'After Raster (Time 2)',
              description: 'Raster from the later time period',
              type: 'ENVIRaster',
            },
          ],
        },
        {
          id: 'intersect',
          type: 'task',
          taskName: 'ImageIntersection',
          comment: 'Clip both images to the same spatial extent and pixel grid',
        },
        {
          id: 'sam_diff',
          type: 'task',
          taskName: 'SAMImageDifference',
          comment:
            'Compute spectral-angle difference; smaller angle = less change',
        },
        {
          id: 'outputs',
          type: 'outputparameters',
        },
      ],
      edges: [
        {
          from: 'inputs',
          fromParameters: ['before_raster'],
          to: 'intersect',
          toParameters: ['input_raster1'],
        },
        {
          from: 'inputs',
          fromParameters: ['after_raster'],
          to: 'intersect',
          toParameters: ['input_raster2'],
        },
        {
          from: 'intersect',
          fromParameters: ['output_raster1'],
          to: 'sam_diff',
          toParameters: ['input_raster1'],
        },
        {
          from: 'intersect',
          fromParameters: ['output_raster2'],
          to: 'sam_diff',
          toParameters: ['input_raster2'],
        },
        {
          from: 'sam_diff',
          fromParameters: ['output_raster'],
          to: 'outputs',
          toParameters: [''],
        },
      ],
    },
  ],
};
