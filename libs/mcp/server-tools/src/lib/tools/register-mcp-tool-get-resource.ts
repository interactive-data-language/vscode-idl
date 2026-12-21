import type { MCPServer } from '@idl/mcp/server';
import { MCPResourceIndex } from '@idl/mcp/server-resources';
import { IDL_TRANSLATION } from '@idl/translation';
import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';
import { z } from 'zod';

/**
 * Get a resource from the server
 */
export function RegisterMCPTool_GetResource(server: MCPServer) {
  server.registerTool(
    MCP_TOOL_LOOKUP.GET_RESOURCE,
    {
      title:
        IDL_TRANSLATION.mcp.tools.displayNames[MCP_TOOL_LOOKUP.GET_RESOURCE],
      description: `Returns the content for a resource based on the name. The name should come from "${MCP_TOOL_LOOKUP.LIST_ALL_RESOURCES}".`,
      inputSchema: {
        resourceNames: z
          .array(z.string())
          .describe('The names of the resources to fetch'),
      },
    },
    async (_context, { resourceNames }) => {
      /** Init results by names of sources */
      const results: { [key: string]: string } = {};

      // retrieve all
      for (let i = 0; i < resourceNames.length; i++) {
        // make sure we have requested ID
        if (!MCPResourceIndex.has(resourceNames[i])) {
          return {
            isError: true,
            content: [
              {
                type: 'text',
                text: `No matching resource of name "${resourceNames[i]}", did the name come from the tool "${MCP_TOOL_LOOKUP.LIST_ALL_RESOURCES}"?`,
              },
            ],
          };
        }

        // save by name
        results[resourceNames[i]] = MCPResourceIndex.get(resourceNames[i]);
      }

      return {
        isError: false,
        content: [
          {
            type: 'text',
            text: JSON.stringify(results),
          },
        ],
      };
    },
  );
}
