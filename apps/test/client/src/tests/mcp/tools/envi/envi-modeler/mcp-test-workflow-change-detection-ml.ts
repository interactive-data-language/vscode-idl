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
 * Test creating a machine learning change detection workflow
 */
export const RunMCPTestWorkflowChangeDetectionML: RunnerFunction = async (
  _init,
) => {
  const nodes: ENVIModelerNode[] = [
    {
      id: 'inputs',
      type: 'inputparameters',
      parameters: [
        {
          parameterName: 'time1_raster',
          displayName: 'Time 1 Raster',
          description: 'Raster from the earlier time period',
          type: 'ENVIRaster',
        },
        {
          parameterName: 'time2_raster',
          displayName: 'Time 2 Raster',
          description: 'Raster from the later time period',
          type: 'ENVIRaster',
        },
        {
          parameterName: 'training_roi',
          displayName: 'Training ROIs',
          description: 'ROIs with Background (no change) and Change classes',
          type: 'ENVIROIArray',
        },
      ],
    },
    {
      id: 'intersect',
      type: 'task',
      taskName: 'ImageIntersection',
      comment: 'Align both rasters to the same spatial extent',
    },
    {
      id: 'bandstack',
      type: 'task',
      taskName: 'BuildBandStack',
      comment: 'Stack Time 1 and Time 2 bands into a single multi-band raster',
    },
    {
      id: 'normstats',
      type: 'task',
      taskName: 'NormalizationStatistics',
      comment: 'Calculate min/max normalization statistics from the band stack',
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
      comment: 'Train Random Forest model to detect change vs no-change',
    },
    {
      id: 'classify',
      type: 'task',
      taskName: 'MachineLearningClassification',
      comment: 'Classify the stacked image using the trained model',
    },
    {
      id: 'outputs',
      type: 'outputparameters',
    },
  ];

  const edges = [
    {
      from: 'inputs',
      fromParameters: ['time1_raster'],
      to: 'intersect',
      toParameters: ['input_raster1'],
    },
    {
      from: 'inputs',
      fromParameters: ['time2_raster'],
      to: 'intersect',
      toParameters: ['input_raster2'],
    },
    {
      from: 'intersect',
      fromParameters: ['output_raster1', 'output_raster2'],
      to: 'bandstack',
      toParameters: ['input_rasters'],
    },
    {
      from: 'bandstack',
      fromParameters: ['output_raster'],
      to: 'normstats',
      toParameters: ['input_rasters'],
    },
    {
      from: 'bandstack',
      fromParameters: ['output_raster'],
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
      from: 'bandstack',
      fromParameters: ['output_raster'],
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
      to: 'outputs',
      toParameters: [''],
    },
  ];

  const outputPath = join(
    tmpdir(),
    `test_change_detection_ml_${Date.now()}.model`,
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
