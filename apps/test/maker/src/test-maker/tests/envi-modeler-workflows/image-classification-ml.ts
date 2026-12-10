import type { IAutoENVIModelerTest } from '../../tests.interface';

export const AUTO_ENVI_MODELER_TEST_IMAGE_CLASSIFICATION_ML: IAutoENVIModelerTest =
  {
    suiteName: 'Image classification using machine learning',
    fileName: 'image-classification-ml.spec.ts',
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
                description: 'Raster to classify into thematic categories',
                type: 'ENVIRaster',
              },
              {
                parameterName: 'training_roi',
                displayName: 'Training ROIs',
                description:
                  'ENVI ROI file with labeled training samples for each class',
                type: 'ENVIROIArray',
              },
            ],
          },
          {
            id: 'normstats',
            type: 'task',
            taskName: 'NormalizationStatistics',
            comment:
              'Calculate min/max normalization statistics from the raster',
          },
          {
            id: 'training_data',
            type: 'task',
            taskName: 'MLTrainingDataFromROIs',
            comment: 'Extract spectral training samples from the ROIs',
          },
          {
            id: 'train_model',
            type: 'task',
            taskName: 'TrainRandomForest',
            comment: 'Train Random Forest classifier from labeled samples',
          },
          {
            id: 'classify',
            type: 'task',
            taskName: 'MachineLearningClassification',
            comment: 'Apply the trained model to classify the entire image',
          },
          {
            id: 'smooth',
            type: 'task',
            taskName: 'ClassificationSmoothing',
            comment:
              'Remove salt-and-pepper noise from the classification result',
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
            to: 'normstats',
            toParameters: ['input_rasters'],
          },
          {
            from: 'inputs',
            fromParameters: ['input_raster'],
            to: 'training_data',
            toParameters: ['input_raster'],
          },
          {
            from: 'inputs',
            fromParameters: ['training_roi'],
            to: 'training_data',
            toParameters: ['input_roi'],
          },
          {
            from: 'normstats',
            fromParameters: ['normalization'],
            to: 'training_data',
            toParameters: ['normalize_min_max'],
          },
          {
            from: 'training_data',
            fromParameters: ['output_raster'],
            to: 'train_model',
            toParameters: ['input_rasters'],
          },
          {
            from: 'inputs',
            fromParameters: ['input_raster'],
            to: 'classify',
            toParameters: ['input_raster'],
          },
          {
            from: 'train_model',
            fromParameters: ['output_model'],
            to: 'classify',
            toParameters: ['input_model'],
          },
          {
            from: 'normstats',
            fromParameters: ['normalization'],
            to: 'classify',
            toParameters: ['normalize_min_max'],
          },
          {
            from: 'classify',
            fromParameters: ['output_raster'],
            to: 'smooth',
            toParameters: ['input_raster'],
          },
          {
            from: 'smooth',
            fromParameters: ['output_raster'],
            to: 'outputs',
            toParameters: [''],
          },
        ],
      },
    ],
  };
