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

describe(`[auto generated] DataManager and View node validation`, () => {
  it(`[auto generated] allows valid types for datamanager (ENVIRaster)`, () => {
    // define nodes
    const nodes: ENVIModelerNode[] = [
      {
        id: 'input_params',
        type: 'inputparameters',
        parameters: [
          {
            parameterName: 'input_raster',
            displayName: 'Input Raster',
            description: 'A raster',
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
      },
      {
        id: 'datamanager',
        type: 'datamanager',
      },
    ];

    // define edges
    const edges: ENVIModelerEdge[] = [
      {
        from: 'input_params',
        fromParameters: ['input_raster'],
        to: 'spectral_index',
        toParameters: ['input_raster'],
      },
      {
        from: 'spectral_index',
        fromParameters: ['output_raster'],
        to: 'datamanager',
        toParameters: ['input_raster'],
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
              name: 'input_raster',
              display_name: 'Input Raster',
              description: 'A raster',
              type: 'ENVIRaster',
            },
          ],
        },
        {
          display_name: 'Spectral Index',
          location: [1400, 1490],
          name: 'task_1',
          type: 'task',
          envitask: {
            name: 'SpectralIndex',
            static_input: {
              index: 'Normalized Difference Vegetation Index',
            },
          },
        },
        {
          display_name: 'Data Manager',
          location: [1600, 1490],
          name: 'dataManager_1',
          type: 'datamanager',
          revision: '1.0.0',
        },
      ],
      edges: [
        {
          from_node: 'parameters_1',
          from_parameters: ['input_raster'],
          to_node: 'task_1',
          to_parameters: ['input_raster'],
        },
        {
          from_node: 'task_1',
          from_parameters: ['output_raster'],
          to_node: 'dataManager_1',
          to_parameters: ['input_raster'],
        },
      ],
    } as Record<string, unknown>;

    // verify workflow
    expect(CreateENVIModelerWorkflow(nodes, edges, registry)).toEqual(
      expectedWorkflow,
    );
  });

  it(`[auto generated] allows valid types for view (ENVIRaster)`, () => {
    // define nodes
    const nodes: ENVIModelerNode[] = [
      {
        id: 'input_params',
        type: 'inputparameters',
        parameters: [
          {
            parameterName: 'input_raster',
            displayName: 'Input Raster',
            description: 'A raster',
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
      },
      {
        id: 'view',
        type: 'view',
      },
    ];

    // define edges
    const edges: ENVIModelerEdge[] = [
      {
        from: 'input_params',
        fromParameters: ['input_raster'],
        to: 'spectral_index',
        toParameters: ['input_raster'],
      },
      {
        from: 'spectral_index',
        fromParameters: ['output_raster'],
        to: 'view',
        toParameters: ['input_raster'],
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
              name: 'input_raster',
              display_name: 'Input Raster',
              description: 'A raster',
              type: 'ENVIRaster',
            },
          ],
        },
        {
          display_name: 'Spectral Index',
          location: [1400, 1490],
          name: 'task_1',
          type: 'task',
          envitask: {
            name: 'SpectralIndex',
            static_input: {
              index: 'Normalized Difference Vegetation Index',
            },
          },
        },
        {
          display_name: 'View',
          location: [1600, 1490],
          name: 'view_1',
          type: 'view',
          revision: '1.0.0',
        },
      ],
      edges: [
        {
          from_node: 'parameters_1',
          from_parameters: ['input_raster'],
          to_node: 'task_1',
          to_parameters: ['input_raster'],
        },
        {
          from_node: 'task_1',
          from_parameters: ['output_raster'],
          to_node: 'view_1',
          to_parameters: ['input_raster'],
        },
      ],
    } as Record<string, unknown>;

    // verify workflow
    expect(CreateENVIModelerWorkflow(nodes, edges, registry)).toEqual(
      expectedWorkflow,
    );
  });

  it(`[auto generated] allows multiple connections to datamanager`, () => {
    // define nodes
    const nodes: ENVIModelerNode[] = [
      {
        id: 'input_params',
        type: 'inputparameters',
        parameters: [
          {
            parameterName: 'raster1',
            displayName: 'Raster 1',
            description: 'First raster',
            type: 'ENVIRaster',
          },
          {
            parameterName: 'raster2',
            displayName: 'Raster 2',
            description: 'Second raster',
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
      },
      {
        id: 'si2',
        type: 'task',
        taskName: 'SpectralIndex',
        staticInput: {
          index: 'Normalized Difference Vegetation Index',
        },
      },
      {
        id: 'datamanager',
        type: 'datamanager',
      },
    ];

    // define edges
    const edges: ENVIModelerEdge[] = [
      {
        from: 'input_params',
        fromParameters: ['raster1'],
        to: 'si1',
        toParameters: ['input_raster'],
      },
      {
        from: 'input_params',
        fromParameters: ['raster2'],
        to: 'si2',
        toParameters: ['input_raster'],
      },
      {
        from: 'si1',
        fromParameters: ['output_raster'],
        to: 'datamanager',
        toParameters: ['input_raster'],
      },
      {
        from: 'si2',
        fromParameters: ['output_raster'],
        to: 'datamanager',
        toParameters: ['input_raster'],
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
              name: 'raster1',
              display_name: 'Raster 1',
              description: 'First raster',
              type: 'ENVIRaster',
            },
            {
              name: 'raster2',
              display_name: 'Raster 2',
              description: 'Second raster',
              type: 'ENVIRaster',
            },
          ],
        },
        {
          display_name: 'Spectral Index',
          location: [1400, 1490],
          name: 'task_1',
          type: 'task',
          envitask: {
            name: 'SpectralIndex',
            static_input: {
              index: 'Normalized Difference Vegetation Index',
            },
          },
        },
        {
          display_name: 'Spectral Index',
          location: [1600, 1490],
          name: 'task_2',
          type: 'task',
          envitask: {
            name: 'SpectralIndex',
            static_input: {
              index: 'Normalized Difference Vegetation Index',
            },
          },
        },
        {
          display_name: 'Data Manager',
          location: [1800, 1490],
          name: 'dataManager_1',
          type: 'datamanager',
          revision: '1.0.0',
        },
      ],
      edges: [
        {
          from_node: 'parameters_1',
          from_parameters: ['raster1'],
          to_node: 'task_1',
          to_parameters: ['input_raster'],
        },
        {
          from_node: 'parameters_1',
          from_parameters: ['raster2'],
          to_node: 'task_2',
          to_parameters: ['input_raster'],
        },
        {
          from_node: 'task_1',
          from_parameters: ['output_raster'],
          to_node: 'dataManager_1',
          to_parameters: ['input_raster'],
        },
        {
          from_node: 'task_2',
          from_parameters: ['output_raster'],
          to_node: 'dataManager_1',
          to_parameters: ['input_raster'],
        },
      ],
    } as Record<string, unknown>;

    // verify workflow
    expect(CreateENVIModelerWorkflow(nodes, edges, registry)).toEqual(
      expectedWorkflow,
    );
  });

  it(`[auto generated] allows ENVIVector for datamanager`, () => {
    // define nodes
    const nodes: ENVIModelerNode[] = [
      {
        id: 'input_params',
        type: 'inputparameters',
        parameters: [
          {
            parameterName: 'input_vector',
            displayName: 'Input Vector',
            description: 'A vector',
            type: 'ENVIVector',
          },
        ],
      },
      {
        id: 'buffer',
        type: 'task',
        taskName: 'VectorRecordsToBoundingBox',
      },
      {
        id: 'datamanager',
        type: 'datamanager',
      },
    ];

    // define edges
    const edges: ENVIModelerEdge[] = [
      {
        from: 'input_params',
        fromParameters: ['input_vector'],
        to: 'buffer',
        toParameters: ['input_vector'],
      },
      {
        from: 'buffer',
        fromParameters: ['output_vector'],
        to: 'datamanager',
        toParameters: ['input_vector'],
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
              name: 'input_vector',
              display_name: 'Input Vector',
              description: 'A vector',
              type: 'ENVIVector',
            },
          ],
        },
        {
          display_name: 'Vector Records to Bounding Box',
          location: [1400, 1490],
          name: 'task_1',
          type: 'task',
          envitask: {
            name: 'VectorRecordsToBoundingBox',
          },
        },
        {
          display_name: 'Data Manager',
          location: [1600, 1490],
          name: 'dataManager_1',
          type: 'datamanager',
          revision: '1.0.0',
        },
      ],
      edges: [
        {
          from_node: 'parameters_1',
          from_parameters: ['input_vector'],
          to_node: 'task_1',
          to_parameters: ['input_vector'],
        },
        {
          from_node: 'task_1',
          from_parameters: ['output_vector'],
          to_node: 'dataManager_1',
          to_parameters: ['input_vector'],
        },
      ],
    } as Record<string, unknown>;

    // verify workflow
    expect(CreateENVIModelerWorkflow(nodes, edges, registry)).toEqual(
      expectedWorkflow,
    );
  });

  it(`[auto generated] rejects array type for view`, () => {
    // define nodes
    const nodes: ENVIModelerNode[] = [
      {
        id: 'task1',
        type: 'task',
        taskName: 'DiceRasterByTileCount',
      },
      {
        id: 'view',
        type: 'view',
      },
    ];

    // define edges
    const edges: ENVIModelerEdge[] = [
      {
        from: 'task1',
        fromParameters: ['output_raster'],
        to: 'view',
        toParameters: [],
      },
    ];

    // validate nodes
    const errors = ValidateENVIModelerWorkflow(nodes, edges, registry);

    // define expected errors
    const expectedErrors: string[] = [
      'The "fromParameters" property on edge node 0 (zero-based) has problems that need resolved:',
      '  "output_raster" is an array parameters and cannot be connected to view',
    ];

    // verify errors
    expect(errors).toEqual(expectedErrors);
  });

  it(`[auto generated] rejects array type for data manager`, () => {
    // define nodes
    const nodes: ENVIModelerNode[] = [
      {
        id: 'task1',
        type: 'task',
        taskName: 'DiceRasterByTileCount',
      },
      {
        id: 'dm',
        type: 'datamanager',
      },
    ];

    // define edges
    const edges: ENVIModelerEdge[] = [
      {
        from: 'task1',
        fromParameters: ['output_raster'],
        to: 'dm',
        toParameters: [],
      },
    ];

    // validate nodes
    const errors = ValidateENVIModelerWorkflow(nodes, edges, registry);

    // define expected errors
    const expectedErrors: string[] = [
      'The "fromParameters" property on edge node 0 (zero-based) has problems that need resolved:',
      '  "output_raster" is an array parameters and cannot be connected to datamanager',
    ];

    // verify errors
    expect(errors).toEqual(expectedErrors);
  });
});
