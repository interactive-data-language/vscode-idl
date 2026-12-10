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
 * Test creating a spectral index + layer stack + ISODATA workflow
 */
export const RunMCPTestWorkflowSpectralIndexIsodata: RunnerFunction = async (
  _init,
) => {
  const nodes: ENVIModelerNode[] = [
    {
      id: 'inputs',
      type: 'inputparameters',
      parameters: [
        {
          parameterName: 'raster1',
          displayName: 'Raster 1',
          description: 'First input raster for spectral index computation',
          type: 'ENVIRaster',
        },
        {
          parameterName: 'raster2',
          displayName: 'Raster 2',
          description: 'Second input raster for spectral index computation',
          type: 'ENVIRaster',
        },
        {
          parameterName: 'raster3',
          displayName: 'Raster 3',
          description: 'Third input raster for spectral index computation',
          type: 'ENVIRaster',
        },
      ],
    },
    {
      id: 'si1',
      type: 'task',
      taskName: 'SpectralIndex',
      staticInput: {
        index: 'Normalized Difference Vegetation Index',
      },
      comment: 'Compute NDVI for Raster 1',
    },
    {
      id: 'si2',
      type: 'task',
      taskName: 'SpectralIndex',
      staticInput: {
        index: 'Normalized Difference Vegetation Index',
      },
      comment: 'Compute NDVI for Raster 2',
    },
    {
      id: 'si3',
      type: 'task',
      taskName: 'SpectralIndex',
      staticInput: {
        index: 'Normalized Difference Vegetation Index',
      },
      comment: 'Compute NDVI for Raster 3',
    },
    {
      id: 'layerstack',
      type: 'task',
      taskName: 'BuildLayerStack',
      comment:
        'Stack all three spectral index rasters into a single multi-band image',
    },
    {
      id: 'isodata',
      type: 'task',
      taskName: 'ISODATAClassification',
      comment: 'Unsupervised classification of the stacked spectral indices',
    },
    {
      id: 'datamanager',
      type: 'datamanager',
    },
    {
      id: 'outputs',
      type: 'outputparameters',
    },
  ];

  const edges = [
    {
      from: 'inputs',
      fromParameters: ['raster1'],
      to: 'si1',
      toParameters: ['input_raster'],
    },
    {
      from: 'inputs',
      fromParameters: ['raster2'],
      to: 'si2',
      toParameters: ['input_raster'],
    },
    {
      from: 'inputs',
      fromParameters: ['raster3'],
      to: 'si3',
      toParameters: ['input_raster'],
    },
    {
      from: 'si1',
      fromParameters: ['output_raster'],
      to: 'layerstack',
      toParameters: ['input_rasters'],
    },
    {
      from: 'si2',
      fromParameters: ['output_raster'],
      to: 'layerstack',
      toParameters: ['input_rasters'],
    },
    {
      from: 'si3',
      fromParameters: ['output_raster'],
      to: 'layerstack',
      toParameters: ['input_rasters'],
    },
    {
      from: 'layerstack',
      fromParameters: ['output_raster'],
      to: 'isodata',
      toParameters: ['input_raster'],
    },
    {
      from: 'isodata',
      fromParameters: ['output_raster'],
      to: 'datamanager',
      toParameters: [''],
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
    `test_spectral_index_isodata_${Date.now()}.model`,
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
