import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';

export const RUN_IDL_CODE_DESCRIPTION = `
Executes a string of one or more lines of IDL code separated with new line characters.

The code will be prepared and executed, and standard output will be returned along with a flag indicating if it executed successfully.

You can provide an entire file's worth of code to run and this tool will manage the execution without a separate file needing to be written to disk.

This tool should be used whenever IDL code needs to be executed that is not within a file. To run a file that already exists on disk, use "${MCP_TOOL_LOOKUP.RUN_IDL_FILE}".`;
