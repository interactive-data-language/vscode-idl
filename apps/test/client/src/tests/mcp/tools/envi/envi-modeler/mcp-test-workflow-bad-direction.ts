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
 * Test workflow validation with bad edge direction (connecting wrong parameters)
 */
export const RunMCPTestWorkflowBadDirection: RunnerFunction = async (_init) => {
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

  // Invalid edges: connecting input parameter to output parameter (wrong direction)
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
      fromParameters: ['input_raster1'], // Invalid: trying to connect input instead of output
      to: 'layerstack_task',
      toParameters: ['output_raster'], // Invalid: connecting to output instead of input
    },
    {
      from: 'layerstack_task',
      fromParameters: ['output_raster'],
      to: 'output_params',
      toParameters: [''],
    },
  ];

  const outputPath = join(tmpdir(), `test_bad_direction_${Date.now()}.model`);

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
