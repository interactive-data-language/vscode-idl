import { ValidateENVIModelerWorkflow } from '@idl/envi/modeler';
import { LogManager } from '@idl/logger';
import { MCPTaskRegistry } from '@idl/mcp/tasks';
import { IDL_INDEX_OPTIONS, IDLIndex } from '@idl/parsing/index';
import type { ENVIModelerEdge, ENVIModelerNode } from '@idl/types/envi/modeler';
import { GLOBAL_TOKEN_TYPES } from '@idl/types/idl-data-types';
import { DEFAULT_IDL_EXTENSION_CONFIG } from '@idl/vscode/extension-config';

IDL_INDEX_OPTIONS.IS_TEST = true;

// create log manager
const logManager = new LogManager({
  alert: () => {
    // do nothing
  },
});

// disable logs
logManager.setInterceptor(() => {
  // do nothing
});

// create index
const index = new IDLIndex(logManager, 1, false);

// load global tokens
index.loadGlobalTokens(DEFAULT_IDL_EXTENSION_CONFIG);

// create registry
const registry = new MCPTaskRegistry({ logger: logManager });

// populate registry
registry.registerTasksFromGlobalTokens(
  index.globalIndex.globalTokensByTypeByName[GLOBAL_TOKEN_TYPES.FUNCTION],
  index.globalIndex.globalTokensByTypeByName[GLOBAL_TOKEN_TYPES.STRUCTURE],
);

describe(`[auto generated] Bad Edges`, () => {
  it(`[auto generated] for simple cases`, () => {
    // define nodes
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

    // define edges
    const edges: ENVIModelerEdge[] = [
      {
        from: 'input_params12',
        fromParameters: ['input_raster1'],
        to: 'intersection_task12',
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

    // validate nodes
    const errors = ValidateENVIModelerWorkflow(nodes, edges, registry);

    // define expected errors
    const expectedErrors: string[] = [
      'Edge 0 (zero-based) references unknown source node id "input_params12"',
      'Edge 0 (zero-based) references unknown target node id "intersection_task12"',
    ];

    // verify errors
    expect(errors).toEqual(expectedErrors);
  });
});
