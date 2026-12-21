import type { MCPServer } from '@idl/mcp/server';
import { IDL_TRANSLATION } from '@idl/translation';
import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';
import { z } from 'zod';

import { RUN_IDL_CODE_DESCRIPTION } from './register-mcp-tool-run-idl-code.interface';

/**
 * Registers a tool that runs IDL code
 */
export function RegisterMCPTool_RunIDLCode(server: MCPServer) {
  server.registerTool(
    MCP_TOOL_LOOKUP.RUN_IDL_CODE,
    {
      title:
        IDL_TRANSLATION.mcp.tools.displayNames[MCP_TOOL_LOOKUP.RUN_IDL_CODE],
      description: RUN_IDL_CODE_DESCRIPTION,
      inputSchema: {
        code: z
          .string()
          .describe(
            `The IDL code that should be executed. The code will always run with IDL's \`idl2\` compile option set and, if needed, will have an "end" statement appended to the code before it runs. To run a file on disk, use the tool "${MCP_TOOL_LOOKUP.RUN_IDL_FILE}".`,
          ),
      },
    },
    async ({ executionId }, { code }) => {
      // send request
      const resp = await server.sendIDLRequest(
        executionId,
        MCP_TOOL_LOOKUP.RUN_IDL_CODE,
        { code },
      );

      // return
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
