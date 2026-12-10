import { GLOBAL_TOKEN_TYPES } from '@idl/types/idl-data-types';
import { type ENVIToolRoutineType, MCP_TOOL_LOOKUP } from '@idl/types/mcp';

export const NO_MATCHES = `No matches`;

/**
 * Routine type for ENVI Tools, docs come from the function "ENVI<ToolName>Task"
 */
export const ENVI_TOOL_ROUTINE_TYPE: ENVIToolRoutineType = 'ENVITool';

/**
 * Regex to detect ENVI Task functions and extract the ENVI Tool name
 */
const ENVI_TASK_FUNCTION_REGEX = /^ENVI(.+)Task$/i;

/**
 * Routine types that are not IDL global tokens, mapped to the global
 * token type and the routine name where their docs live
 */
export const SPECIAL_ROUTINE_TYPES = {
  [ENVI_TOOL_ROUTINE_TYPE]: {
    type: GLOBAL_TOKEN_TYPES.FUNCTION,
    /** Routine name from the ENVI Tool name */
    name: (name: string) => `ENVI${name}Task`,
    /** ENVI Tool name from a routine display name, undefined if not a task */
    toolName: (display: string) => ENVI_TASK_FUNCTION_REGEX.exec(display)?.[1],
  },
};

export const GET_ROUTINE_DOCS_DESCRIPTION = `
Returns detailed information about one or more IDL routines.

Returns an array with one entry per requested routine: the first match found, or the text "${NO_MATCHES}" if the routine can't be found.

To discover routines, use "${MCP_TOOL_LOOKUP.SEARCH_FOR_ROUTINE}" before this tool.

Examples:

- Return docs for the plot function:
  {"routines":[{"routineName":"plot", "type":"Function"}]}

- Return docs about the HTTPRequest class (i.e. properties):
  {"routines":[{"routineName":"httprequest", "type":"StructureOrClassDefinition"}]}

- Return a full description, including IDL examples, for the ENVI Tool "ISODataClassification":
  {"routines":[{"routineName":"ISODataClassification", "type":"${ENVI_TOOL_ROUTINE_TYPE}"}]}
`;
