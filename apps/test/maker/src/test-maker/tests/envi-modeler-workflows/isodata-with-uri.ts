import type { IAutoENVIModelerTest } from '../../tests.interface';

export const AUTO_ENVI_MODELER_TEST_ISODATA_WITH_URI: IAutoENVIModelerTest = {
  suiteName: 'ISODATA classification with output URI',
  fileName: 'isodata-with-uri.spec.ts',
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
              description:
                'Raster to classify using ISODATA unsupervised method',
              type: 'ENVIRaster',
            },
            {
              parameterName: 'output_raster_uri',
              displayName: 'Output Raster URI',
              description:
                'Fully-qualified path for the output classification raster',
              type: 'String',
            },
          ],
        },
        {
          id: 'isodata',
          type: 'task',
          taskName: 'ISODATAClassification',
          comment:
            'Cluster pixels into classes using the ISODATA unsupervised algorithm',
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
          to: 'isodata',
          toParameters: ['input_raster'],
        },
        {
          from: 'inputs',
          fromParameters: ['output_raster_uri'],
          to: 'isodata',
          toParameters: ['output_raster_uri'],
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
