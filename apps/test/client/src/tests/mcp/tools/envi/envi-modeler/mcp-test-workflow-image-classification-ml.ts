import type { ENVIModelerNode } from '@idl/types/envi/modeler';
import {
  MCP_TOOL_LOOKUP,
  type MCPTool_CreateENVIModelerWorkflow,
} from '@idl/types/mcp';
import expect from 'expect';
import { existsSync, unlinkSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

import type { RunnerFunction } from '../../../../runner.interface';
import { CallMCPTool } from '../../../helpers/call-mcp-tool';
import { LogWhenExpectSuccess } from '../../../helpers/test-loggers';

/**
 * Test creating an image classification ML workflow
 */
export const RunMCPTestWorkflowImageClassificationML: RunnerFunction = async (
  _init,
) => {
  const nodes: ENVIModelerNode[] = [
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
      comment: 'Calculate min/max normalization statistics from the raster',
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
      comment: 'Remove salt-and-pepper noise from the classification result',
    },
    {
      id: 'outputs',
      type: 'outputparameters',
    },
  ];

  const edges = [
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
  ];

  const outputPath = join(
    tmpdir(),
    `test_image_classification_ml_${Date.now()}.model`,
  );

  const result = await CallMCPTool<MCPTool_CreateENVIModelerWorkflow>(
    MCP_TOOL_LOOKUP.CREATE_ENVI_MODELER_WORKFLOW,
    {
      nodes,
      edges,
      filePath: outputPath,
    },
  );

  LogWhenExpectSuccess(result);
  expect(result.isError).toBeFalsy();

  // Verify output file exists
  expect(existsSync(outputPath)).toBeTruthy();

  // Clean up output file
  if (existsSync(outputPath)) {
    unlinkSync(outputPath);
  }
};
