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
 * Test creating a spectral index (NDVI) computation workflow
 */
export const RunMCPTestWorkflowDatasetIndex: RunnerFunction = async (_init) => {
  const nodes: ENVIModelerNode[] = [
    {
      id: 'inputs',
      type: 'inputparameters',
      parameters: [
        {
          parameterName: 'input_raster',
          displayName: 'Input Raster',
          description:
            'Multi-spectral or hyperspectral raster with wavelength metadata',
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
      comment:
        'Compute NDVI to highlight vegetation; use QuerySpectralIndices to discover available indices for your raster',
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
      to: 'spectral_index',
      toParameters: ['input_raster'],
    },
    {
      from: 'spectral_index',
      fromParameters: ['output_raster'],
      to: 'outputs',
      toParameters: [''],
    },
  ];

  const outputPath = join(tmpdir(), `test_dataset_index_${Date.now()}.model`);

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
