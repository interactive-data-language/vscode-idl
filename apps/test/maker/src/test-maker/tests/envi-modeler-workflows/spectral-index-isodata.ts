import type { IAutoENVIModelerTest } from '../../tests.interface';

export const AUTO_ENVI_MODELER_TEST_SPECTRAL_INDEX_ISODATA: IAutoENVIModelerTest =
  {
    suiteName: 'Spectral index + layer stack + ISODATA classification workflow',
    fileName: 'spectral-index-isodata.spec.ts',
    tests: [
      {
        name: 'for the happy path',
        nodes: [
          {
            id: 'inputs',
            type: 'inputparameters',
            parameters: [
              {
                parameterName: 'raster1',
                displayName: 'Raster 1',
                description:
                  'First input raster for spectral index computation',
                type: 'ENVIRaster',
              },
              {
                parameterName: 'raster2',
                displayName: 'Raster 2',
                description:
                  'Second input raster for spectral index computation',
                type: 'ENVIRaster',
              },
              {
                parameterName: 'raster3',
                displayName: 'Raster 3',
                description:
                  'Third input raster for spectral index computation',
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
            comment: 'Compute NDVI for Raster 1',
          },
          {
            id: 'si2',
            type: 'task',
            taskName: 'SpectralIndex',
            staticInput: {
              index: 'Normalized Difference Vegetation Index',
            },
            comment: 'Compute NDVI for Raster 2',
          },
          {
            id: 'si3',
            type: 'task',
            taskName: 'SpectralIndex',
            staticInput: {
              index: 'Normalized Difference Vegetation Index',
            },
            comment: 'Compute NDVI for Raster 3',
          },
          {
            id: 'layerstack',
            type: 'task',
            taskName: 'BuildLayerStack',
            comment:
              'Stack all three spectral index rasters into a single multi-band image',
          },
          {
            id: 'isodata',
            type: 'task',
            taskName: 'ISODATAClassification',
            comment:
              'Unsupervised classification of the stacked spectral indices',
          },
          {
            id: 'datamanager',
            type: 'datamanager',
          },
          {
            id: 'outputs',
            type: 'outputparameters',
          },
        ],
        edges: [
          {
            from: 'inputs',
            fromParameters: ['raster1'],
            to: 'si1',
            toParameters: ['input_raster'],
          },
          {
            from: 'inputs',
            fromParameters: ['raster2'],
            to: 'si2',
            toParameters: ['input_raster'],
          },
          {
            from: 'inputs',
            fromParameters: ['raster3'],
            to: 'si3',
            toParameters: ['input_raster'],
          },
          {
            from: 'si1',
            fromParameters: ['output_raster'],
            to: 'layerstack',
            toParameters: ['input_rasters'],
          },
          {
            from: 'si2',
            fromParameters: ['output_raster'],
            to: 'layerstack',
            toParameters: ['input_rasters'],
          },
          {
            from: 'si3',
            fromParameters: ['output_raster'],
            to: 'layerstack',
            toParameters: ['input_rasters'],
          },
          {
            from: 'layerstack',
            fromParameters: ['output_raster'],
            to: 'isodata',
            toParameters: ['input_raster'],
          },
          {
            from: 'isodata',
            fromParameters: ['output_raster'],
            to: 'datamanager',
            toParameters: [''],
          },
          {
            from: 'isodata',
            fromParameters: ['output_raster'],
            to: 'outputs',
            toParameters: [''],
          },
        ],
      },
    ],
  };
