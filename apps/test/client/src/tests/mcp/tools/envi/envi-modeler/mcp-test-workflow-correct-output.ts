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
 * Test creating a complex ML workflow with dual classification and change detection
 */
export const RunMCPTestWorkflowCorrectOutput: RunnerFunction = async (
  _init,
) => {
  const nodes: ENVIModelerNode[] = [
    {
      id: 'inputs',
      type: 'inputparameters',
      parameters: [
        {
          parameterName: 'time1_raster',
          displayName: 'Time 1 Raster (August)',
          description: 'Input raster for first time period (e.g., August 2021)',
          type: 'ENVIRaster',
        },
        {
          parameterName: 'time2_raster',
          displayName: 'Time 2 Raster (November)',
          description:
            'Input raster for second time period (e.g., November 2021)',
          type: 'ENVIRaster',
        },
        {
          parameterName: 'training_roi',
          displayName: 'Training ROIs',
          description: 'ROI samples for each landcover class',
          type: 'ENVIROIArray',
        },
      ],
    },
    {
      id: 'norm_stats',
      type: 'task',
      taskName: 'NormalizationStatistics',
      comment: 'Calculate min/max values for data normalization',
    },
    {
      id: 'training_data',
      type: 'task',
      taskName: 'MLTrainingDataFromROIs',
      comment: 'Extract training pixels from ROIs',
    },
    {
      id: 'train_model',
      type: 'task',
      taskName: 'TrainRandomForest',
      staticInput: { oob_score: true },
      comment: 'Train Random Forest classifier with 100 trees',
    },
    {
      id: 'classify_time1',
      type: 'task',
      displayName: 'Classify Time 1',
      taskName: 'MachineLearningClassification',
      comment: 'Classify August image',
    },
    {
      id: 'classify_time2',
      type: 'task',
      displayName: 'Classify Time 2',
      taskName: 'MachineLearningClassification',
      comment: 'Classify November image',
    },
    {
      id: 'align_images',
      type: 'task',
      taskName: 'ImageIntersection',
      comment: 'Align classifications to same extent',
    },
    {
      id: 'change_detection',
      type: 'task',
      taskName: 'ThematicChange',
      staticInput: { merge_no_change: true },
      comment: 'Detect landcover changes between time periods',
    },
    { id: 'outputs', type: 'outputparameters' },
  ];

  const edges = [
    {
      from: 'inputs',
      fromParameters: ['time1_raster'],
      to: 'norm_stats',
      toParameters: ['input_rasters'],
    },
    {
      from: 'inputs',
      fromParameters: ['time1_raster'],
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
      from: 'norm_stats',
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
      fromParameters: ['time1_raster'],
      to: 'classify_time1',
      toParameters: ['input_raster'],
    },
    {
      from: 'train_model',
      fromParameters: ['output_model'],
      to: 'classify_time1',
      toParameters: ['input_model'],
    },
    {
      from: 'norm_stats',
      fromParameters: ['normalization'],
      to: 'classify_time1',
      toParameters: ['normalize_min_max'],
    },
    {
      from: 'inputs',
      fromParameters: ['time2_raster'],
      to: 'classify_time2',
      toParameters: ['input_raster'],
    },
    {
      from: 'train_model',
      fromParameters: ['output_model'],
      to: 'classify_time2',
      toParameters: ['input_model'],
    },
    {
      from: 'norm_stats',
      fromParameters: ['normalization'],
      to: 'classify_time2',
      toParameters: ['normalize_min_max'],
    },
    {
      from: 'classify_time1',
      fromParameters: ['output_raster'],
      to: 'align_images',
      toParameters: ['input_raster1'],
    },
    {
      from: 'classify_time2',
      fromParameters: ['output_raster'],
      to: 'align_images',
      toParameters: ['input_raster2'],
    },
    {
      from: 'align_images',
      fromParameters: ['output_raster1'],
      to: 'change_detection',
      toParameters: ['input_raster1'],
    },
    {
      from: 'align_images',
      fromParameters: ['output_raster2'],
      to: 'change_detection',
      toParameters: ['input_raster2'],
    },
    {
      from: 'change_detection',
      fromParameters: ['output_raster'],
      to: 'outputs',
      toParameters: [''],
    },
  ];

  const outputPath = join(tmpdir(), `test_correct_output_${Date.now()}.model`);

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
