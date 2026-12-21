import type { MCPServer } from '@idl/mcp/server';
import { IDL_TRANSLATION } from '@idl/translation';
import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';
import { z } from 'zod';

import { GET_IDL_STATE_DESCRIPTION } from './register-mcp-tool-get-idl-state.interface';

/** 
 * Registers the get-idl-state tool 
 * 
 * Changes to parameters should be reflected in: extension\agents\instructions\idl.instructions.md

 */
export function RegisterMCPTool_GetIDLState(server: MCPServer) {
  server.registerTool(
    MCP_TOOL_LOOKUP.GET_IDL_STATE,
    {
      title:
        IDL_TRANSLATION.mcp.tools.displayNames[MCP_TOOL_LOOKUP.GET_IDL_STATE],
      description: GET_IDL_STATE_DESCRIPTION,
      inputSchema: {
        action: z
          .enum([
            'get-info',
            'get-variables',
            'get-stack',
            'get-output',
            'get-errors',
            'get-coverage',
          ])
          .describe('The inspection action to perform.'),
        frameId: z
          .number()
          .optional()
          .describe(
            'Scope frame index for get-variables. Defaults to current frame (0).',
          ),
        filePath: z
          .string()
          .optional()
          .describe('File path required for get-coverage.'),
      },
    },
    async ({ executionId }, { action, frameId, filePath }) => {
      const resp = await server.sendIDLRequest(
        executionId,
        MCP_TOOL_LOOKUP.GET_IDL_STATE,
        { action, frameId, filePath },
      );

      return {
        isError: !resp.success,
        content: [
          {
            type: 'text',
            text: JSON.stringify(resp),
          },
        ],
      };
    },
  );
}
