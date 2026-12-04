import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';

export const NO_MATCHES = `No matches`;

export const GET_ROUTINE_DOCS_DESCRIPTION = `
Returns detailed information about one or more IDL routines.

Returns an array with one entry per requested routine: the first match found, or the text "${NO_MATCHES}" if the routine can't be found.

To discover routines, use "${MCP_TOOL_LOOKUP.SEARCH_FOR_ROUTINE}" before this tool.

Examples:

- Return docs for the plot function:
  {"routines":[{"name":"plot", "type":"Function"}]}

- Return docs about the HTTPRequest class (i.e. properties):
  {"routines":[{"name":"httprequest", "type":"StructureOrClassDefinition"}]}
`;
