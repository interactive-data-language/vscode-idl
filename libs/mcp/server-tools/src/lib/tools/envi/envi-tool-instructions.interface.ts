import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';

/**
 * Shared description for our MCP tools that run ENVI tools
 */
export const ENVI_TOOL_INSTRUCTIONS = `
For image processing and remote sensing or spectral questions, follow these rules:

If you have not loaded an ENVI skill, retrieve the skill "envi-image-analysis" from "${MCP_TOOL_LOOKUP.GET_SKILL}" for instructions prior to running any tools below.

ENVI Tools (also called ENVI Tasks) are run with 3 MCP tools:

1. "${MCP_TOOL_LOOKUP.LIST_ENVI_TOOLS}" - Discover the available ENVI Tools. This returns a list of names and descriptions.

  -  *CRITICAL* load this entire response into your context window to make sure you can properly answer questions.

  - (Optional) Use "${MCP_TOOL_LOOKUP.LIST_ENVI_TOOL_WORKFLOWS}" and "${MCP_TOOL_LOOKUP.GET_ENVI_TOOL_WORKFLOW}" to find combinations of ENVI Tools that solve specific problems.

2. "${MCP_TOOL_LOOKUP.GET_ENVI_TOOL_PARAMETERS}" - Call this with the name of one ENVI Tool. It returns the parameter schema (what inputs the ENVI Tool needs).

3. "${MCP_TOOL_LOOKUP.RUN_ENVI_TOOL}" - Run the ENVI Tool, providing the parameters as JSON that matches the schema you retrieved.

💡 RULES:
- Always call "${MCP_TOOL_LOOKUP.LIST_ENVI_TOOLS}" first when you need to check which ENVI Tools are available.
- Always call "${MCP_TOOL_LOOKUP.GET_ENVI_TOOL_PARAMETERS}" before running an ENVI Tool, so you know what inputs are required.
- Do not guess parameters - retrieve the schema first.
`;
