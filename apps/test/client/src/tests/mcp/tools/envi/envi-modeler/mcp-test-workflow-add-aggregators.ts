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
 * Test creating a workflow with aggregators (image intersection + layer stacking)
 */
export const RunMCPTestWorkflowAddAggregators: RunnerFunction = async (
  _init,
) => {
  // Define workflow nodes and edges
  const nodes: ENVIModelerNode[] = [
    {
      id: 'input_params',
      type: 'inputparameters',
      displayName: 'Input Parameters',
      parameters: [
        {
          parameterName: 'input_raster1',
          displayName: 'First Input Raster',
          description: 'First raster for image intersection',
          type: 'ENVIRaster',
        },
        {
          parameterName: 'input_raster2',
          displayName: 'Second Input Raster',
          description: 'Second raster for image intersection',
          type: 'ENVIRaster',
        },
      ],
    },
    {
      id: 'intersection_task',
      type: 'task',
      displayName: 'Image Intersection',
      taskName: 'ImageIntersection',
      comment: 'Finds the overlapping area between two input rasters',
    },
    {
      id: 'layerstack_task',
      type: 'task',
      displayName: 'Build Layer Stack',
      taskName: 'BuildLayerStack',
      comment:
        'Stacks the two intersection results into a single multi-band raster',
    },
    {
      id: 'output_params',
      type: 'outputparameters',
      displayName: 'Output Parameters',
    },
  ];

  const edges = [
    {
      from: 'input_params',
      fromParameters: ['input_raster1'],
      to: 'intersection_task',
      toParameters: ['input_raster1'],
    },
    {
      from: 'input_params',
      fromParameters: ['input_raster2'],
      to: 'intersection_task',
      toParameters: ['input_raster2'],
    },
    {
      from: 'intersection_task',
      fromParameters: ['output_raster1', 'output_raster2'],
      to: 'layerstack_task',
      toParameters: ['input_rasters'],
    },
    {
      from: 'layerstack_task',
      fromParameters: ['output_raster'],
      to: 'output_params',
      toParameters: [''],
    },
  ];

  // Generate temp output path
  const outputPath = join(tmpdir(), `test_add_aggregators_${Date.now()}.model`);

  // Call the MCP tool to create the workflow
  const result = await CallMCPTool<MCPTool_CreateENVIModelerWorkflow>(
    MCP_TOOL_LOOKUP.CREATE_ENVI_MODELER_WORKFLOW,
    {
      nodes,
      edges,
      filePath: outputPath,
    },
  );

  // Log if failure
  LogWhenExpectSuccess(result);

  // Verify the tool succeeded
  expect(result.isError).toBeFalsy();

  // Verify output file exists
  expect(existsSync(outputPath)).toBeTruthy();

  // Clean up output file
  if (existsSync(outputPath)) {
    unlinkSync(outputPath);
  }
};
