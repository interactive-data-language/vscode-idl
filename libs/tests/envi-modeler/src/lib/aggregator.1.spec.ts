import {
  CreateENVIModelerWorkflow,
  ValidateENVIModelerWorkflow,
} from '@idl/envi/modeler';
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

describe(`[auto generated] Add aggregators`, () => {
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

    // validate nodes
    const errors = ValidateENVIModelerWorkflow(nodes, edges, registry);

    // define expected errors
    const expectedErrors: string[] = [];

    // verify errors
    expect(errors).toEqual(expectedErrors);

    // define expected workflow
    const expectedWorkflow = {
      schema: 'envimodel_1.0',
      nodes: [
        {
          display_name: 'Input Parameters',
          location: [1200, 1640],
          name: 'parameters_1',
          type: 'inputparameters',
          parameters: [
            {
              name: 'input_raster1',
              display_name: 'First Input Raster',
              description: 'First raster for image intersection',
              type: 'ENVIRaster',
            },
            {
              name: 'input_raster2',
              display_name: 'Second Input Raster',
              description: 'Second raster for image intersection',
              type: 'ENVIRaster',
            },
          ],
        },
        {
          display_name: 'Image Intersection',
          location: [1400, 1490],
          name: 'task_1',
          type: 'task',
          envitask: {
            name: 'ImageIntersection',
          },
        },
        {
          display_name: 'Aggregator',
          location: [1600, 1490],
          name: 'aggregator_1',
          type: 'aggregator',
          revision: '1.0.0',
          extract: 1,
        },
        {
          display_name: 'Build Layer Stack',
          location: [1800, 1490],
          name: 'task_2',
          type: 'task',
          envitask: {
            name: 'BuildLayerStack',
          },
        },
        {
          display_name: 'Output Parameters',
          location: [2000, 1490],
          name: 'parameters_2',
          type: 'outputparameters',
        },
        {
          display_name: 'Finds the overlapping area between two input rasters',
          location: [1400, 1400],
          name: 'comment_1',
          type: 'comment',
        },
        {
          display_name:
            'Stacks the two intersection results into a single multi-band raster',
          location: [1800, 1400],
          name: 'comment_2',
          type: 'comment',
        },
      ],
      edges: [
        {
          from_node: 'parameters_1',
          from_parameters: ['input_raster1'],
          to_node: 'task_1',
          to_parameters: ['input_raster1'],
        },
        {
          from_node: 'parameters_1',
          from_parameters: ['input_raster2'],
          to_node: 'task_1',
          to_parameters: ['input_raster2'],
        },
        {
          from_node: 'task_2',
          from_parameters: ['output_raster'],
          to_node: 'parameters_2',
          to_parameters: [''],
        },
        {
          from_node: 'task_1',
          from_parameters: ['output_raster1'],
          to_node: 'aggregator_1',
          to_parameters: [''],
        },
        {
          from_node: 'task_1',
          from_parameters: ['output_raster2'],
          to_node: 'aggregator_1',
          to_parameters: [''],
        },
        {
          from_node: 'aggregator_1',
          from_parameters: ['output'],
          to_node: 'task_2',
          to_parameters: ['input_rasters'],
        },
      ],
    } as Record<string, unknown>;

    // verify workflow
    expect(CreateENVIModelerWorkflow(nodes, edges, registry)).toEqual(
      expectedWorkflow,
    );
  });
});
