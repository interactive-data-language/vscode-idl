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
 * Test creating a deep learning pixel classification workflow
 */
export const RunMCPTestWorkflowDeepLearning: RunnerFunction = async (_init) => {
  const nodes: ENVIModelerNode[] = [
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
  ];

  const edges = [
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
  ];

  const outputPath = join(tmpdir(), `test_deep_learning_${Date.now()}.model`);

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
