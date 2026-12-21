import type { MCPServer } from '@idl/mcp/server';
import type { RegistryLocation, RegistryLocation_File } from '@idl/mcp/shared';
import type { ITaskInformation, MCPTaskRegistry } from '@idl/mcp/tasks';
import { IDL_TRANSLATION } from '@idl/translation';
import {
  MCP_TOOL_LOOKUP,
  type MCPTool_RunENVITool,
  type MCPToolParams,
  type MCPToolResponse,
} from '@idl/types/mcp';
import { z } from 'zod';

import { IS_ENVI_INSTALLED } from '../../register-all-mcp-tools';
import { ENVI_INSTALL_MESSAGE } from './envi-install-message.interface';

/**
 * Registers a tool that can run an ENVI Task
 */
export function RegisterMCPTool_RunENVITool(
  server: MCPServer,
  registry: MCPTaskRegistry,
) {
  server.registerTool(
    MCP_TOOL_LOOKUP.RUN_ENVI_TOOL,
    {
      title:
        IDL_TRANSLATION.mcp.tools.displayNames[MCP_TOOL_LOOKUP.RUN_ENVI_TOOL],
      description: `Runs an ENVI Tool with the provided input parameters. The ENVI Tool name comes from "${MCP_TOOL_LOOKUP.LIST_ENVI_TOOLS}" and the input parameters should *ALWAYS* match the schema returned by "${MCP_TOOL_LOOKUP.GET_ENVI_TOOL_PARAMETERS}". Do not guess parameters.`,
      inputSchema: {
        toolName: z
          .string()
          .describe(
            `The name of the ENVI Tool to run. Must come from the tool "${MCP_TOOL_LOOKUP.LIST_ENVI_TOOLS}".`,
          ),
        inputParameters: z
          .object({})
          .catchall(z.any())
          .describe(
            `A JSON object containing the ENVI Tool parameters that matches the JSON schema returned from the tool "${MCP_TOOL_LOOKUP.GET_ENVI_TOOL_PARAMETERS}".`,
          ),
        interactive: z
          .boolean()
          .default(false)
          .describe(
            `If true, the tool will appear in the ENVI UI and the user can fine-tune/tweak parameters. Only do this when requested.`,
          ),
      },
    },
    async (
      { executionId, policy },
      { toolName, inputParameters, interactive },
    ) => {
      // make sure ENVI is installed
      if (!IS_ENVI_INSTALLED) {
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: ENVI_INSTALL_MESSAGE,
            },
          ],
        };
      }

      if (!policy.enviTool(toolName) || !registry.hasTask(toolName)) {
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: `ENVI Tool with name "${toolName}" is not known, did it come from the tool "${MCP_TOOL_LOOKUP.LIST_ENVI_TOOLS}"?`,
            },
          ],
        };
      }

      // auto-append expected file extensions to URI parameters before we
      // validate and run, so the LLM doesn't need to get this exactly right
      registry.sanitizeInputParameters(toolName, inputParameters);

      // validate the parameters
      const isValid = registry.validateInputParameters(
        toolName,
        inputParameters,
      );

      // report error
      if (!isValid.success) {
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text:
                isValid.reason ||
                'MCP Error -32602: Input parameters failed validation',
            },
          ],
        };
      }

      /** Get detail for our task */
      const detail = registry.getTaskDetail(toolName) as ITaskInformation;

      // strictly typed parameters and make sure we always have content in the cells
      const params: MCPToolParams<MCPTool_RunENVITool> = {
        interactive,
        toolName,
        inputParameters,
      };

      /**
       * Check if we have location information that we need to process
       */
      if (detail.location) {
        switch (detail.location.type) {
          // file
          case 'file':
            params.uri = (
              detail.location as RegistryLocation<RegistryLocation_File>
            ).meta.path;
            break;

          // from a repository
          // @TODO install the package before execution
          case 'repository':
            throw new Error('Unhandled case to download from repository');
            // return {
            //   isError: true,
            //   content: [
            //     {
            //       type: 'text',
            //       text: `Tool exists in a repository and we haven't updated the logic to support. Stop execution and alert the user.`,
            //     },
            //   ],
            // };
            break;
          default:
            break;
        }
      }

      const resp = (await server.sendIDLRequest(
        executionId,
        MCP_TOOL_LOOKUP.RUN_ENVI_TOOL,
        params,
      )) as MCPToolResponse<MCPTool_RunENVITool>;

      // sanitize the output parameters
      registry.sanitizeOutputParameters(resp.result || {});

      return {
        isError: !resp.success,
        content: [
          {
            type: 'text',
            text: JSON.stringify(resp),
          },
          // {
          //   type: 'text',
          //   text: `Tool execution status: ${JSON.stringify(resp)}`,
          // },
          // {
          //   type: 'text',
          //   text: `Task outputs: ${JSON.stringify(resp.outputParameters)}`,
          // },
        ],
      };
    },
  );
}
