import type { IAutoENVIModelerTest } from '../../tests.interface';

export const AUTO_ENVI_MODELER_TEST_DATAMANAGER_VIEW_VALIDATION: IAutoENVIModelerTest =
  {
    suiteName: 'DataManager and View node validation',
    fileName: 'datamanager-view-validation.spec.ts',
    tests: [
      {
        name: 'allows valid types for datamanager (ENVIRaster)',
        nodes: [
          {
            id: 'input_params',
            type: 'inputparameters',
            parameters: [
              {
                parameterName: 'input_raster',
                displayName: 'Input Raster',
                description: 'A raster',
                type: 'ENVIRaster',
              },
            ],
          },
          {
            id: 'spectral_index',
            type: 'task',
            taskName: 'SpectralIndex',
            staticInput: {
              index: 'Normalized Difference Vegetation Index',
            },
          },
          {
            id: 'datamanager',
            type: 'datamanager',
          },
        ],
        edges: [
          {
            from: 'input_params',
            fromParameters: ['input_raster'],
            to: 'spectral_index',
            toParameters: ['input_raster'],
          },
          {
            from: 'spectral_index',
            fromParameters: ['output_raster'],
            to: 'datamanager',
            toParameters: [''],
          },
        ],
      },
      {
        name: 'allows valid types for view (ENVIRaster)',
        nodes: [
          {
            id: 'input_params',
            type: 'inputparameters',
            parameters: [
              {
                parameterName: 'input_raster',
                displayName: 'Input Raster',
                description: 'A raster',
                type: 'ENVIRaster',
              },
            ],
          },
          {
            id: 'spectral_index',
            type: 'task',
            taskName: 'SpectralIndex',
            staticInput: {
              index: 'Normalized Difference Vegetation Index',
            },
          },
          {
            id: 'view',
            type: 'view',
          },
        ],
        edges: [
          {
            from: 'input_params',
            fromParameters: ['input_raster'],
            to: 'spectral_index',
            toParameters: ['input_raster'],
          },
          {
            from: 'spectral_index',
            fromParameters: ['output_raster'],
            to: 'view',
            toParameters: [''],
          },
        ],
      },
      {
        name: 'allows multiple connections to datamanager',
        nodes: [
          {
            id: 'input_params',
            type: 'inputparameters',
            parameters: [
              {
                parameterName: 'raster1',
                displayName: 'Raster 1',
                description: 'First raster',
                type: 'ENVIRaster',
              },
              {
                parameterName: 'raster2',
                displayName: 'Raster 2',
                description: 'Second raster',
                type: 'ENVIRaster',
              },
            ],
          },
          {
            id: 'si1',
            type: 'task',
            taskName: 'SpectralIndex',
            staticInput: {
              index: 'Normalized Difference Vegetation Index',
            },
          },
          {
            id: 'si2',
            type: 'task',
            taskName: 'SpectralIndex',
            staticInput: {
              index: 'Normalized Difference Vegetation Index',
            },
          },
          {
            id: 'datamanager',
            type: 'datamanager',
          },
        ],
        edges: [
          {
            from: 'input_params',
            fromParameters: ['raster1'],
            to: 'si1',
            toParameters: ['input_raster'],
          },
          {
            from: 'input_params',
            fromParameters: ['raster2'],
            to: 'si2',
            toParameters: ['input_raster'],
          },
          {
            from: 'si1',
            fromParameters: ['output_raster'],
            to: 'datamanager',
            toParameters: [''],
          },
          {
            from: 'si2',
            fromParameters: ['output_raster'],
            to: 'datamanager',
            toParameters: [''],
          },
        ],
      },
      {
        name: 'allows ENVIVector for datamanager',
        nodes: [
          {
            id: 'input_params',
            type: 'inputparameters',
            parameters: [
              {
                parameterName: 'input_vector',
                displayName: 'Input Vector',
                description: 'A vector',
                type: 'ENVIVector',
              },
            ],
          },
          {
            id: 'buffer',
            type: 'task',
            taskName: 'VectorRecordsToBoundingBox',
          },
          {
            id: 'datamanager',
            type: 'datamanager',
          },
        ],
        edges: [
          {
            from: 'input_params',
            fromParameters: ['input_vector'],
            to: 'buffer',
            toParameters: ['input_vector'],
          },
          {
            from: 'buffer',
            fromParameters: ['output_vector'],
            to: 'datamanager',
            toParameters: [''],
          },
        ],
      },
      {
        name: 'rejects array type for view',
        nodes: [
          {
            id: 'task1',
            type: 'task',
            taskName: 'DiceRasterByTileCount',
          },
          {
            id: 'view',
            type: 'view',
          },
        ],
        edges: [
          {
            from: 'task1',
            fromParameters: ['output_raster'],
            to: 'view',
            toParameters: [''],
          },
        ],
      },
      {
        name: 'rejects array type for data manager',
        nodes: [
          {
            id: 'task1',
            type: 'task',
            taskName: 'DiceRasterByTileCount',
          },
          {
            id: 'dm',
            type: 'datamanager',
          },
        ],
        edges: [
          {
            from: 'task1',
            fromParameters: ['output_raster'],
            to: 'dm',
            toParameters: [''],
          },
        ],
      },
    ],
  };
