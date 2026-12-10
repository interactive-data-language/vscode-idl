import { ValidateENVIModelerWorkflow } from '@idl/envi/modeler';
import { LogManager } from '@idl/logger';
import { MCPTaskRegistry } from '@idl/mcp/tasks';
import { IDL_INDEX_OPTIONS, IDLIndex } from '@idl/parsing/index';
import type { ENVIModelerEdge, ENVIModelerNode } from '@idl/types/envi/modeler';
import { GLOBAL_TOKEN_TYPES } from '@idl/types/idl-data-types';
import { DEFAULT_IDL_EXTENSION_CONFIG } from '@idl/vscode/extension-config';

IDL_INDEX_OPTIONS.IS_TEST = true;

// create log manager
const logManager = new LogManager({
  alert: () => {
    // do nothing
  },
});

// disable logs
logManager.setInterceptor(() => {
  // do nothing
});

// create index
const index = new IDLIndex(logManager, 1, false);

// load global tokens
index.loadGlobalTokens(DEFAULT_IDL_EXTENSION_CONFIG);

// create registry
const registry = new MCPTaskRegistry({ logger: logManager });

// populate registry
registry.registerTasksFromGlobalTokens(
  index.globalIndex.globalTokensByTypeByName[GLOBAL_TOKEN_TYPES.FUNCTION],
  index.globalIndex.globalTokensByTypeByName[GLOBAL_TOKEN_TYPES.STRUCTURE],
);

describe(`[auto generated] Parameter error tests`, () => {
  it(`[auto generated] For machine learning`, () => {
    // define nodes
    const nodes: ENVIModelerNode[] = [
      {
        id: 'inputs',
        type: 'inputparameters',
        parameters: [
          {
            parameterName: 'time1_raster',
            displayName: 'Time 1 Image',
            description: 'Pre-event raster image',
            type: 'ENVIRaster',
          },
          {
            parameterName: 'time2_raster',
            displayName: 'Time 2 Image',
            description: 'Post-event raster image',
            type: 'ENVIRaster',
          },
          {
            parameterName: 'training_rois',
            displayName: 'Training ROIs',
            description: 'ROIs with Background (no change) and Change classes',
            type: 'ENVIROIArray',
          },
        ],
      },
      {
        id: 'intersection',
        type: 'task',
        displayName: 'Image Intersection',
        taskName: 'ImageIntersection',
      },
      {
        id: 'bandstack',
        type: 'task',
        displayName: 'Build Band Stack',
        taskName: 'BuildBandStack',
      },
      {
        id: 'normstats',
        type: 'task',
        displayName: 'Normalization Statistics',
        taskName: 'NormalizationStatistics',
      },
      {
        id: 'trainingdata',
        type: 'task',
        displayName: 'Extract Training Data',
        taskName: 'MLTrainingDataFromROIs',
      },
      {
        id: 'trainmodel',
        type: 'task',
        displayName: 'Train Random Forest Model',
        taskName: 'TrainRandomForest',
      },
      {
        id: 'classify',
        type: 'task',
        displayName: 'ML Classification',
        taskName: 'MachineLearningClassification',
      },
      {
        id: 'smoothing',
        type: 'task',
        displayName: 'Classification Smoothing',
        taskName: 'ClassificationSmoothing',
      },
      {
        id: 'outputs',
        type: 'outputparameters',
        displayName: 'Workflow Outputs',
      },
      {
        id: 'view_result',
        type: 'view',
        displayName: 'View Result',
      },
    ];

    // define edges
    const edges: ENVIModelerEdge[] = [
      {
        from: 'inputs',
        fromParameters: ['time1_raster', 'time2_raster'],
        to: 'intersection',
        toParameters: ['input_raster1', 'input_raster2'],
      },
      {
        from: 'intersection',
        fromParameters: ['output_raster1', 'output_raster2'],
        to: 'bandstack',
        toParameters: ['input_raster1', 'input_raster2'],
      },
      {
        from: 'bandstack',
        fromParameters: ['output_raster'],
        to: 'normstats',
        toParameters: ['input_raster'],
      },
      {
        from: 'bandstack',
        fromParameters: ['output_raster'],
        to: 'trainingdata',
        toParameters: ['input_raster'],
      },
      {
        from: 'inputs',
        fromParameters: ['training_rois'],
        to: 'trainingdata',
        toParameters: ['input_roi'],
      },
      {
        from: 'trainingdata',
        fromParameters: ['output_training_data'],
        to: 'trainmodel',
        toParameters: ['input_training_data'],
      },
      {
        from: 'normstats',
        fromParameters: ['output_normalization_statistics'],
        to: 'trainmodel',
        toParameters: ['input_normalization_statistics'],
      },
      {
        from: 'bandstack',
        fromParameters: ['output_raster'],
        to: 'classify',
        toParameters: ['input_raster'],
      },
      {
        from: 'trainmodel',
        fromParameters: ['output_model'],
        to: 'classify',
        toParameters: ['input_model'],
      },
      {
        from: 'normstats',
        fromParameters: ['output_normalization_statistics'],
        to: 'classify',
        toParameters: ['input_normalization_statistics'],
      },
      {
        from: 'classify',
        fromParameters: ['output_raster'],
        to: 'smoothing',
        toParameters: ['input_raster'],
      },
      {
        from: 'smoothing',
        fromParameters: ['output_raster'],
        to: 'outputs',
        toParameters: [''],
      },
      {
        from: 'smoothing',
        fromParameters: ['output_raster'],
        to: 'view_result',
        toParameters: ['input_raster'],
      },
    ];

    // validate nodes
    const errors = ValidateENVIModelerWorkflow(nodes, edges, registry);

    // define expected errors
    const expectedErrors: string[] = [
      'The "toParameters" property on edge node 1 (zero-based) has problems that need resolved:',
      '  "input_raster1" is not a known parameter of "BuildBandStack"',
      '  "input_raster2" is not a known parameter of "BuildBandStack"',
      'The "toParameters" property on edge node 2 (zero-based) has problems that need resolved:',
      '  "input_raster" is not a known parameter of "NormalizationStatistics"',
      'The "fromParameters" property on edge node 5 (zero-based) has problems that need resolved:',
      '  "output_training_data" is not a known parameter of "MLTrainingDataFromROIs"',
      'The "toParameters" property on edge node 5 (zero-based) has problems that need resolved:',
      '  "input_training_data" is not a known parameter of "TrainRandomForest"',
      'The "fromParameters" property on edge node 6 (zero-based) has problems that need resolved:',
      '  "output_normalization_statistics" is not a known parameter of "NormalizationStatistics"',
      'The "toParameters" property on edge node 6 (zero-based) has problems that need resolved:',
      '  "input_normalization_statistics" is not a known parameter of "TrainRandomForest"',
      'The "fromParameters" property on edge node 9 (zero-based) has problems that need resolved:',
      '  "output_normalization_statistics" is not a known parameter of "NormalizationStatistics"',
      'The "toParameters" property on edge node 9 (zero-based) has problems that need resolved:',
      '  "input_normalization_statistics" is not a known parameter of "MachineLearningClassification"',
    ];

    // verify errors
    expect(errors).toEqual(expectedErrors);
  });
});
