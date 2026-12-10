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
 * Test creating an orthorectification workflow
 */
export const RunMCPTestWorkflowOrthorectification: RunnerFunction = async (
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
          description: 'RPC-based raster to orthorectify',
          type: 'ENVIRaster',
        },
        {
          parameterName: 'dem_raster',
          displayName: 'DEM Raster',
          description: 'Digital elevation model for terrain correction',
          type: 'ENVIRaster',
        },
      ],
    },
    {
      id: 'ortho',
      type: 'task',
      taskName: 'RPCOrthorectification',
      comment: 'Remove terrain-induced distortions using RPC metadata and DEM',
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
      to: 'ortho',
      toParameters: ['input_raster'],
    },
    {
      from: 'inputs',
      fromParameters: ['dem_raster'],
      to: 'ortho',
      toParameters: ['dem_raster'],
    },
    {
      from: 'ortho',
      fromParameters: ['output_raster'],
      to: 'outputs',
      toParameters: [''],
    },
  ];

  const outputPath = join(
    tmpdir(),
    `test_orthorectification_${Date.now()}.model`,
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
