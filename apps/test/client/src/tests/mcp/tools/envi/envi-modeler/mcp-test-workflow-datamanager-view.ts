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
 * Test creating workflows with datamanager and view nodes (valid cases)
 */
export const RunMCPTestWorkflowDatamanagerView: RunnerFunction = async (
  _init,
) => {
  // Test 1: Valid ENVIRaster to datamanager
  const nodes1: ENVIModelerNode[] = [
    {
      id: 'input_params',
      type: 'inputparameters',
      parameters: [
        {
          parameterName: 'input_raster',
          displayName: 'Input Raster',
          description: 'A raster',
          type: 'ENVIRaster',
        },
      ],
    },
    {
      id: 'spectral_index',
      type: 'task',
      taskName: 'SpectralIndex',
      staticInput: {
        index: 'Normalized Difference Vegetation Index',
      },
    },
    {
      id: 'datamanager',
      type: 'datamanager',
    },
  ];

  const edges1 = [
    {
      from: 'input_params',
      fromParameters: ['input_raster'],
      to: 'spectral_index',
      toParameters: ['input_raster'],
    },
    {
      from: 'spectral_index',
      fromParameters: ['output_raster'],
      to: 'datamanager',
      toParameters: [''],
    },
  ];

  const outputPath1 = join(
    tmpdir(),
    `test_datamanager_view_1_${Date.now()}.model`,
  );

  const result1 = await CallMCPTool<MCPTool_CreateENVIModelerWorkflow>(
    MCP_TOOL_LOOKUP.CREATE_ENVI_MODELER_WORKFLOW,
    {
      nodes: nodes1,
      edges: edges1,
      filePath: outputPath1,
    },
  );

  LogWhenExpectSuccess(result1);
  expect(result1.isError).toBeFalsy();

  // Verify output files exist
  expect(existsSync(outputPath1)).toBeTruthy();

  // Clean up output files
  if (existsSync(outputPath1)) {
    unlinkSync(outputPath1);
  }

  // Test 2: Valid ENVIRaster to view
  const nodes2: ENVIModelerNode[] = [
    {
      id: 'input_params',
      type: 'inputparameters',
      parameters: [
        {
          parameterName: 'input_raster',
          displayName: 'Input Raster',
          description: 'A raster',
          type: 'ENVIRaster',
        },
      ],
    },
    {
      id: 'spectral_index',
      type: 'task',
      taskName: 'SpectralIndex',
      staticInput: {
        index: 'Normalized Difference Vegetation Index',
      },
    },
    {
      id: 'view',
      type: 'view',
    },
  ];

  const edges2 = [
    {
      from: 'input_params',
      fromParameters: ['input_raster'],
      to: 'spectral_index',
      toParameters: ['input_raster'],
    },
    {
      from: 'spectral_index',
      fromParameters: ['output_raster'],
      to: 'view',
      toParameters: [''],
    },
  ];

  const outputPath2 = join(
    tmpdir(),
    `test_datamanager_view_2_${Date.now()}.model`,
  );

  const result2 = await CallMCPTool<MCPTool_CreateENVIModelerWorkflow>(
    MCP_TOOL_LOOKUP.CREATE_ENVI_MODELER_WORKFLOW,
    {
      nodes: nodes2,
      edges: edges2,
      filePath: outputPath2,
    },
  );

  LogWhenExpectSuccess(result2);
  expect(result2.isError).toBeFalsy();

  // Verify output files exist
  expect(existsSync(outputPath2)).toBeTruthy();

  // Clean up output files
  if (existsSync(outputPath2)) {
    unlinkSync(outputPath2);
  }
};
