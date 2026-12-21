import type { MCPServer } from '@idl/mcp/server';
import type { MCPTaskRegistry } from '@idl/mcp/tasks';
import { IDL_TRANSLATION } from '@idl/translation';
import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';

import { IS_ENVI_INSTALLED } from '../../register-all-mcp-tools';
import { ENVI_INSTALL_MESSAGE } from './envi-install-message.interface';

/**
 * Registers a tool that can run an ENVI Task
 *
 * Note that this filters some tasks for users. See this file for what is always skipped:
 *
 * - libs\mcp\server-tools\src\lib\tools\envi\register-mcp-tool-list-envi-tools.ts
 *
 */
export function RegisterMCPTool_ListENVITools(
  server: MCPServer,
  registry: MCPTaskRegistry,
) {
  // register tool
  server.registerTool(
    MCP_TOOL_LOOKUP.LIST_ENVI_TOOLS,
    {
      title:
        IDL_TRANSLATION.mcp.tools.displayNames[MCP_TOOL_LOOKUP.LIST_ENVI_TOOLS],
      description: `Lists all image processing, SAR processing, and spectral analysis tools (ENVI Tools) that ENVI has available. *CRITICAL* load this entire response into your context window to make sure you can properly answer questions. After choosing an ENVI Tool, call "${MCP_TOOL_LOOKUP.GET_ENVI_TOOL_PARAMETERS}" for its parameter schema, then run it with "${MCP_TOOL_LOOKUP.RUN_ENVI_TOOL}". If you have not loaded an ENVI skill, retrieve "envi-image-analysis" from "${MCP_TOOL_LOOKUP.GET_SKILL}" first.`,
      inputSchema: {},
    },
    async (id, inputParameters) => {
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

      return {
        isError: false,
        content: [
          {
            type: 'text',
            /**
             * When we change the response from this tool, search for MCP_TOOL_LOOKUP.LIST_ENVI_TOOLS and make
             * sure everything is updated across the board.
             *
             * See these:
             * - apps/test/client/src/tests/mcp/tools/envi/regression-tests/mcp-test-list-envi-tools-regression.ts
             * - apps/test/client/src/tests/mcp/tools/envi/mcp-test-list-envi-tools.ts
             * - apps/test/client/src/tests/mcp/tools/envi/regression-tests/mcp-test-list-envi-tools-regression.ts
             */
            text: JSON.stringify(
              await registry.list({ policy: server.getPolicy() }),
            ),
          },
        ],
      };
    },
  );
}
