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
 * Test creating a change detection workflow using spectral angle difference
 */
export const RunMCPTestWorkflowChangeDetection: RunnerFunction = async (
  _init,
) => {
  const nodes: ENVIModelerNode[] = [
    {
      id: 'inputs',
      type: 'inputparameters',
      parameters: [
        {
          parameterName: 'before_raster',
          displayName: 'Before Raster (Time 1)',
          description: 'Raster from the earlier time period',
          type: 'ENVIRaster',
        },
        {
          parameterName: 'after_raster',
          displayName: 'After Raster (Time 2)',
          description: 'Raster from the later time period',
          type: 'ENVIRaster',
        },
      ],
    },
    {
      id: 'intersect',
      type: 'task',
      taskName: 'ImageIntersection',
      comment: 'Clip both images to the same spatial extent and pixel grid',
    },
    {
      id: 'sam_diff',
      type: 'task',
      taskName: 'SAMImageDifference',
      comment: 'Compute spectral-angle difference; smaller angle = less change',
    },
    {
      id: 'outputs',
      type: 'outputparameters',
    },
  ];

  const edges = [
    {
      from: 'inputs',
      fromParameters: ['before_raster'],
      to: 'intersect',
      toParameters: ['input_raster1'],
    },
    {
      from: 'inputs',
      fromParameters: ['after_raster'],
      to: 'intersect',
      toParameters: ['input_raster2'],
    },
    {
      from: 'intersect',
      fromParameters: ['output_raster1'],
      to: 'sam_diff',
      toParameters: ['input_raster1'],
    },
    {
      from: 'intersect',
      fromParameters: ['output_raster2'],
      to: 'sam_diff',
      toParameters: ['input_raster2'],
    },
    {
      from: 'sam_diff',
      fromParameters: ['output_raster'],
      to: 'outputs',
      toParameters: [''],
    },
  ];

  const outputPath = join(
    tmpdir(),
    `test_change_detection_${Date.now()}.model`,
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
