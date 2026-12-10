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
 * Test creating a workflow with URI output parameters
 */
export const RunMCPTestWorkflowIsodataWithUri: RunnerFunction = async (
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
          description: 'Raster to classify using ISODATA unsupervised method',
          type: 'ENVIRaster',
        },
        {
          parameterName: 'output_raster_uri',
          displayName: 'Output Raster URI',
          description:
            'Fully-qualified path for the output classification raster',
          type: 'String',
        },
      ],
    },
    {
      id: 'isodata',
      type: 'task',
      taskName: 'ISODATAClassification',
      comment:
        'Cluster pixels into classes using the ISODATA unsupervised algorithm',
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
      to: 'isodata',
      toParameters: ['input_raster'],
    },
    {
      from: 'inputs',
      fromParameters: ['output_raster_uri'],
      to: 'isodata',
      toParameters: ['output_raster_uri'],
    },
    {
      from: 'isodata',
      fromParameters: ['output_raster'],
      to: 'outputs',
      toParameters: [''],
    },
  ];

  const outputPath = join(
    tmpdir(),
    `test_isodata_with_uri_${Date.now()}.model`,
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
