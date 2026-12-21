import {
  CreateENVIModelerWorkflow,
  ValidateENVIModelerWorkflow,
} from '@idl/envi/modeler';
import type { MCPServer } from '@idl/mcp/server';
import type { MCPTaskRegistry } from '@idl/mcp/tasks';
import { IDL_TRANSLATION } from '@idl/translation';
import type { ENVIModelerEdge, ENVIModelerNode } from '@idl/types/envi/modeler';
import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';
import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { dirname } from 'path';
import { z } from 'zod';

const inputParameterSchema = z.object({
  parameterName: z
    .string()
    .describe(
      'Parameter identifier (lowercase recommended, e.g. input_raster)',
    ),
  displayName: z.string().optional().describe('Human-readable display name'),
  description: z
    .string()
    .optional()
    .describe('Description shown to users at runtime'),
  type: z
    .string()
    .describe(
      'ENVI parameter type (e.g. ENVIRaster, ENVIRasterArray, String, Double, ENVIROIArray, ENVIVIRTUALIZABLEURI)',
    ),
});

const nodeSchema = z.object({
  id: z
    .string()
    .describe(
      'Unique identifier for this node used to connect it in edges. Can be any string.',
    ),
  type: z
    .enum([
      'task',
      'inputparameters',
      'outputparameters',
      'iterator',
      'aggregator',
      'arrayvalues',
      'view',
      'datamanager',
      'propertyextractor',
      'arrayextractor',
    ])
    .describe('The kind of Modeler node to create'),
  displayName: z
    .string()
    .optional()
    .describe(
      'Human-readable label on the node canvas. Auto-generated from taskName when omitted for task nodes.',
    ),
  taskName: z
    .string()
    .optional()
    .describe(
      `ENVI Task name for type='task' or type='arrayextractor'. Must come from the '${MCP_TOOL_LOOKUP.LIST_ENVI_TOOLS}' MCP tool.`,
    ),
  revision: z
    .string()
    .optional()
    .describe('ENVI Task revision string (e.g. "1.0.0"). Omit to use latest.'),
  staticInput: z
    .record(z.string(), z.unknown())
    .optional()
    .describe(
      `Hardcoded task input parameters. Only include values that differ from task defaults, use '${MCP_TOOL_LOOKUP.GET_ENVI_TOOL_PARAMETERS}' to check defaults.`,
    ),
  parameters: z
    .array(inputParameterSchema)
    .optional()
    .describe(
      "For type='inputparameters': parameters the user fills in at runtime.",
    ),
  // value: z
  //   .array(z.unknown())
  //   .optional()
  //   .describe("For type='arrayvalues': the literal values in the array."),
  dataType: z
    .string()
    .optional()
    .describe(
      "For type='arrayvalues': data type of the values (e.g. String, Integer, Unsigned Integer, Float, Double).",
    ),
  extract: z
    .number()
    .optional()
    .describe(
      "For type='aggregator': number of items to extract when closing the iterator loop. Default is 1.",
    ),
  indices: z
    .array(z.number())
    .optional()
    .describe(
      "For type='arrayextractor': zero-based indices of elements to extract.",
    ),
  comment: z
    .string()
    .optional()
    .describe(
      'Optional annotation text for this node. When set, a comment node is automatically placed above this node on the canvas and moves with it if layout shifts.',
    ),
});

const edgeSchema = z.object({
  from: z.string().describe('id of the source node'),
  fromParameters: z
    .array(z.string())
    .describe(
      'Output parameter names on the source node. Use [""] for non-parameter connections (e.g. into an iterator or aggregator).',
    ),
  to: z.string().describe('id of the target node'),
  toParameters: z
    .array(z.string())
    .describe(
      'Input parameter names on the target node. Use [""] for non-parameter connections.',
    ),
});

// ---------------------------------------------------------------------------
// Tool registration
// ---------------------------------------------------------------------------

/**
 * Registers the Create ENVI Modeler Workflow MCP tool.
 *
 * Writes a `.model` file from a simple node/edge description, then asks IDL
 * to open it in ENVI. Generating the file does not require IDL or ENVI, but
 * opening it does.
 */
export function RegisterMCPTool_CreateENVIModelerWorkflow(
  server: MCPServer,
  registry: MCPTaskRegistry,
) {
  server.registerTool(
    MCP_TOOL_LOOKUP.CREATE_ENVI_MODELER_WORKFLOW,
    {
      title:
        IDL_TRANSLATION.mcp.tools.displayNames[
          MCP_TOOL_LOOKUP.CREATE_ENVI_MODELER_WORKFLOW
        ],
      description: [
        'Creates an ENVI Modeler workflow file (.model) from a simplified node and edge description.',
        '',
        '## Critical usage rules',
        `- Task names MUST come from the '${MCP_TOOL_LOOKUP.LIST_ENVI_TOOLS}' MCP tool.`,
        `- Task parameter names and defaults MUST be verified via '${MCP_TOOL_LOOKUP.GET_ENVI_TOOL_PARAMETERS}'.`,
        '- Only include parameters in staticInput that DIFFER from their defaults.',
        '  Default parameters do NOT need to be specified.',
        '- Every edge from/to value must match an id in the nodes array.',
        '',
        '## Node types',
        '- task: An ENVI Task. Requires taskName. Optional: revision, staticInput.',
        '- inputparameters: User-exposed inputs. Requires parameters[].',
        '- outputparameters: Exposes final outputs from the workflow.',
        '- iterator: Loops over an array of values or rasters for batch processing.',
        '- aggregator: Closes an iterator loop, collecting results into an array. Optional: extract (default 1). When used as edge source, fromParameters is always ["output"].',
        '- arrayvalues: A static array of values. Optional: dataType.',
        '- view: SINK node. Displays a raster or value in ENVI. Only appears as edge target, never source. Accepts input_raster or input_string in toParameters.',
        '- datamanager: SINK node. Adds a raster to the ENVI Data Manager. Only appears as edge target, never source. Accepts input_raster in toParameters.',
        '- propertyextractor: Extracts named properties from an ENVI object.',
        '- arrayextractor: Extracts elements from an array by index. Requires indices[].',
        '',
        '## Annotating nodes',
        'Any node can carry an optional `comment` string property.',
        'When set, a comment annotation is automatically placed above that node on the canvas.',
        'Comments follow their node if layout or preprocessing shifts its position.',
        'Do not use a separate comment node type — set the comment property on the node you want to annotate instead.',
        '',
        '## Edge source/sink rules',
        '- inputparameters: SOURCE only — always from_node, never to_node.',
        '- outputparameters: SINK only — always to_node, never from_node. Use [""] for toParameters.',
        '- view: SINK only — always to_node, never from_node.',
        '- datamanager: SINK only — always to_node, never from_node.',
        '',
        '## Other edge connection rules',
        'Use fromParameters/toParameters of [""] for connections that carry no named parameter',
        '(e.g. arrayvalues→iterator, iterator→task port, task→aggregator).',
      ].join('\n'),
      inputSchema: {
        filePath: z
          .string()
          .describe(
            'Fully-qualified output file path ending in ".model". Example: "C:/Users/me/Documents/MyWorkflow.model"',
          ),
        nodes: z
          .array(nodeSchema)
          .describe(
            'Ordered list of workflow nodes. Nodes are laid out left-to-right in the order they appear. Put inputparameters first, then processing tasks, then view/datamanager last.',
          ),
        edges: z
          .array(edgeSchema)
          .describe('Directed connections between node outputs and inputs.'),
      },
    },
    async ({ executionId, policy }, { filePath, nodes, edges }) => {
      if (
        nodes.some((node) => node.taskName && !policy.enviTool(node.taskName))
      ) {
        return {
          isError: true,
          content: [
            { type: 'text', text: 'Workflow contains a disabled task.' },
          ],
        };
      }
      /** Validate the nodes and check for errors */
      const errors = ValidateENVIModelerWorkflow(
        nodes as ENVIModelerNode[],
        edges as ENVIModelerEdge[],
        registry,
      );

      // report MCP tool failure if bad node
      if (errors.length > 0) {
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: `Invalid workflow: ${errors.join('; ')}`,
            },
          ],
        };
      }

      // check if file already exists
      if (existsSync(filePath)) {
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: `Model file already exists. Each workflow must have a unique filename.`,
            },
          ],
        };
      }

      /** Make JSON content */
      const modelJSON = CreateENVIModelerWorkflow(
        nodes as ENVIModelerNode[],
        edges as ENVIModelerEdge[],
        registry,
      );
      const modelContent = JSON.stringify(modelJSON, null, 2);

      // ---- write to disk
      try {
        mkdirSync(dirname(filePath), { recursive: true });
        writeFileSync(filePath, modelContent, 'utf-8');
      } catch (err) {
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: `Failed to write model file: ${String(err)}`,
            },
          ],
        };
      }

      // send request to open the ENVI Modeler Workflow
      const resp = await server.sendIDLRequest(
        executionId,
        MCP_TOOL_LOOKUP.RUN_IDL_CODE,
        { code: `agent_openENVIModelerWorkflow, '${filePath}'` },
      );

      let msgAdd = '';
      if (!resp.success) {
        msgAdd = `\n\nCreated, but encountered error while opening in ENVI, details: ${JSON.stringify(resp)}`;
      }

      return {
        isError: false,
        content: [
          {
            type: 'text',
            text: `ENVI Modeler workflow written to: ${filePath}${msgAdd}`,
          },
        ],
      };
    },
  );
}
