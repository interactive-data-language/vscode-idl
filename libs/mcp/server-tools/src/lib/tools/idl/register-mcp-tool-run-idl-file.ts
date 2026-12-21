import type { MCPServer } from '@idl/mcp/server';
import { IDL_TRANSLATION } from '@idl/translation';
import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';
import { z } from 'zod';

import { RUN_IDL_FILE_DESCRIPTION } from './register-mcp-tool-run-idl-file.interface';

/**
 * Registers a tool that runs a file of IDL code
 */
export function RegisterMCPTool_RunIDLFile(server: MCPServer) {
  server.registerTool(
    MCP_TOOL_LOOKUP.RUN_IDL_FILE,
    {
      title:
        IDL_TRANSLATION.mcp.tools.displayNames[MCP_TOOL_LOOKUP.RUN_IDL_FILE],
      description: RUN_IDL_FILE_DESCRIPTION,
      inputSchema: {
        filePath: z
          .string()
          .describe(
            'The fully-qualified path to a file on disk that contains IDL code that should run.',
          ),
      },
    },
    async ({ executionId }, { filePath }) => {
      const resp = await server.sendIDLRequest(
        executionId,
        MCP_TOOL_LOOKUP.RUN_IDL_FILE,
        {
          filePath,
        },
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
