import type { ENVIModelerNode } from '@idl/types/envi/modeler';
import {
  MCP_TOOL_LOOKUP,
  type MCPTool_CreateENVIModelerWorkflow,
} from '@idl/types/mcp';
import expect from 'expect';
import { tmpdir } from 'os';
import { join } from 'path';

import type { RunnerFunction } from '../../../../runner.interface';
import { CallMCPTool } from '../../../helpers/call-mcp-tool';

/**
 * Test workflow validation with bad parameters (invalid parameter names)
 */
export const RunMCPTestWorkflowParamsBad: RunnerFunction = async (_init) => {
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
    { id: 'view_result', type: 'view', displayName: 'View Result' },
  ];

  // Edges with invalid parameter names
  const edges = [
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
      toParameters: ['input_raster'], // Invalid parameter name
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
      fromParameters: ['output_training_data'], // Invalid parameter name
      to: 'trainmodel',
      toParameters: ['input_training_data'], // Invalid parameter name
    },
    {
      from: 'normstats',
      fromParameters: ['output_normalization_statistics'], // Invalid parameter name
      to: 'trainmodel',
      toParameters: ['input_normalization_statistics'], // Invalid parameter name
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
      fromParameters: ['output_normalization_statistics'], // Invalid parameter name
      to: 'classify',
      toParameters: ['input_normalization_statistics'], // Invalid parameter name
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

  const outputPath = join(tmpdir(), `test_params_bad_${Date.now()}.model`);

  const result = await CallMCPTool<MCPTool_CreateENVIModelerWorkflow>(
    MCP_TOOL_LOOKUP.CREATE_ENVI_MODELER_WORKFLOW,
    {
      nodes,
      edges,
      filePath: outputPath,
    },
  );

  // Verify the tool failed due to validation error
  expect(result.isError).toBeTruthy();
};
