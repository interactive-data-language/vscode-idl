import type { IAutoENVIModelerTest } from '../../tests.interface';

export const AUTO_ENVI_MODELER_TEST_SELECTIVE_DOWNSAMPLING: IAutoENVIModelerTest =
  {
    suiteName: 'Selective downsampling of imagery',
    fileName: 'selective-downsampling.spec.ts',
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
                description: 'Source raster to process',
                type: 'ENVIRaster',
              },
              {
                parameterName: 'mask_roi',
                displayName: 'Mask ROI',
                description:
                  'ROI identifying the regions to selectively downsample',
                type: 'ENVIROIArray',
              },
            ],
          },
          {
            id: 'downsample',
            type: 'task',
            taskName: 'PixelScaleResampleRaster',
            staticInput: {
              pixel_scale: [4, 4],
              resampling: 'Nearest Neighbor',
            },
            comment:
              'Downsample to coarse resolution to create a blocky appearance',
          },
          {
            id: 'roi_mask',
            type: 'task',
            taskName: 'ROIMaskRaster',
            staticInput: {
              data_ignore_value: 0,
            },
            comment:
              'Apply ROI mask so only the target regions show the downsampled result',
          },
          {
            id: 'mosaic',
            type: 'task',
            taskName: 'BuildMosaicRaster',
            comment:
              'Composite the masked downsampled raster on top of the original; masked raster MUST be first',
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
            to: 'downsample',
            toParameters: ['input_raster'],
          },
          {
            from: 'downsample',
            fromParameters: ['output_raster'],
            to: 'roi_mask',
            toParameters: ['input_raster'],
          },
          {
            from: 'inputs',
            fromParameters: ['mask_roi'],
            to: 'roi_mask',
            toParameters: ['input_mask_roi'],
          },
          {
            from: 'roi_mask',
            fromParameters: ['output_raster'],
            to: 'mosaic',
            toParameters: ['input_rasters'],
          },
          {
            from: 'inputs',
            fromParameters: ['input_raster'],
            to: 'mosaic',
            toParameters: ['input_rasters'],
          },
          {
            from: 'mosaic',
            fromParameters: ['output_raster'],
            to: 'outputs',
            toParameters: [''],
          },
        ],
      },
    ],
  };
