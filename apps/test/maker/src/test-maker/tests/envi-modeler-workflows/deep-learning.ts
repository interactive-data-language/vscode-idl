import type { IAutoENVIModelerTest } from '../../tests.interface';

export const AUTO_ENVI_MODELER_TEST_DEEP_LEARNING: IAutoENVIModelerTest = {
  suiteName: 'Deep learning pixel classification',
  fileName: 'deep-learning.spec.ts',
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
              description: 'Raster to classify',
              type: 'ENVIRaster',
            },
            {
              parameterName: 'input_model',
              displayName: 'Deep Learning Model',
              description:
                'Trained ENVI ONNX pixel segmentation model (.envi.onnx)',
              type: 'ENVIVIRTUALIZABLEURI',
            },
          ],
        },
        {
          id: 'classify',
          type: 'task',
          taskName: 'DeepLearningPixelClassification',
          comment: 'Apply ONNX pixel-segmentation model to the input raster',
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
          to: 'classify',
          toParameters: ['input_raster'],
        },
        {
          from: 'inputs',
          fromParameters: ['input_model'],
          to: 'classify',
          toParameters: ['input_model'],
        },
        {
          from: 'classify',
          fromParameters: ['output_classification_raster'],
          to: 'outputs',
          toParameters: [''],
        },
      ],
    },
  ],
};
