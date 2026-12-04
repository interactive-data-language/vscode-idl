import type { MCPServer } from '@idl/mcp/server';
import { MCPResourceIndex } from '@idl/mcp/server-resources';
import { IDL_TRANSLATION } from '@idl/translation';
import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';

/**
 * List all resources
 */
export function RegisterMCPTool_ListAllResources(server: MCPServer) {
  server.registerTool(
    MCP_TOOL_LOOKUP.LIST_ALL_RESOURCES,
    {
      title:
        IDL_TRANSLATION.mcp.tools.displayNames[
          MCP_TOOL_LOOKUP.LIST_ALL_RESOURCES
        ],
      description: `Returns a list of the names of all resources available for IDL. Includes tutorials, how-to guides, example IDL notebooks, and language specifics. This tool provides an alternate way to return resources instead of searching with "${MCP_TOOL_LOOKUP.SEARCH_RESOURCES}". Do not use this to list ENVI's available tools, use the tool "${MCP_TOOL_LOOKUP.LIST_ENVI_TOOLS}" instead. Pass IDs for content you want to retrieve to the tool "${MCP_TOOL_LOOKUP.GET_RESOURCE}" to fetch the resource.`,
      inputSchema: {},
    },
    async (id) => {
      return {
        isError: false,
        content: [
          {
            type: 'text',
            text: JSON.stringify(MCPResourceIndex.list()),
          },
        ],
      };
    },
  );
}
