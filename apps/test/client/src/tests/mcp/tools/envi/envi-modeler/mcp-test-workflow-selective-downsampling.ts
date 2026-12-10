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
 * Test creating a selective downsampling workflow
 */
export const RunMCPTestWorkflowSelectiveDownsampling: RunnerFunction = async (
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
          description: 'Source raster to process',
          type: 'ENVIRaster',
        },
        {
          parameterName: 'mask_roi',
          displayName: 'Mask ROI',
          description: 'ROI identifying the regions to selectively downsample',
          type: 'ENVIROIArray',
        },
      ],
    },
    {
      id: 'downsample',
      type: 'task',
      taskName: 'PixelScaleResampleRaster',
      staticInput: {
        pixel_scale: [4, 4],
        resampling: 'Nearest Neighbor',
      },
      comment: 'Downsample to coarse resolution to create a blocky appearance',
    },
    {
      id: 'roi_mask',
      type: 'task',
      taskName: 'ROIMaskRaster',
      staticInput: {
        data_ignore_value: 0,
      },
      comment:
        'Apply ROI mask so only the target regions show the downsampled result',
    },
    {
      id: 'mosaic',
      type: 'task',
      taskName: 'BuildMosaicRaster',
      comment:
        'Composite the masked downsampled raster on top of the original; masked raster MUST be first',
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
      to: 'downsample',
      toParameters: ['input_raster'],
    },
    {
      from: 'downsample',
      fromParameters: ['output_raster'],
      to: 'roi_mask',
      toParameters: ['input_raster'],
    },
    {
      from: 'inputs',
      fromParameters: ['mask_roi'],
      to: 'roi_mask',
      toParameters: ['input_mask_roi'],
    },
    {
      from: 'roi_mask',
      fromParameters: ['output_raster'],
      to: 'mosaic',
      toParameters: ['input_rasters'],
    },
    {
      from: 'inputs',
      fromParameters: ['input_raster'],
      to: 'mosaic',
      toParameters: ['input_rasters'],
    },
    {
      from: 'mosaic',
      fromParameters: ['output_raster'],
      to: 'outputs',
      toParameters: [''],
    },
  ];

  const outputPath = join(
    tmpdir(),
    `test_selective_downsampling_${Date.now()}.model`,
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
