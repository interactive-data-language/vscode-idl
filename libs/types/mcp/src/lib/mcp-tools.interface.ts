import type { MCPTool_CreateENVIModelerWorkflow } from './http/mcp-tool-create-envi-modeler-workflow.interface';
import type { MCPTool_CreateFolder } from './http/mcp-tool-create-folder.interface';
import type { MCPTool_GetENVIToolParameters } from './http/mcp-tool-get-envi-tool-parameters.interface';
import type { MCPTool_GetENVIToolWorkflow } from './http/mcp-tool-get-envi-tool-workflow.interface';
import type { MCPTool_GetResource } from './http/mcp-tool-get-resource.interface';
import type { MCPTool_GetRoutineDocs } from './http/mcp-tool-get-routine-docs.interface';
import type { MCPTool_GetSkill } from './http/mcp-tool-get-skill.interface';
import type { MCPTool_ListAllResources } from './http/mcp-tool-list-all-resources.interface';
import type { MCPTool_ListENVITools } from './http/mcp-tool-list-envi-tools.interface';
import type { MCPTool_ListSkills } from './http/mcp-tool-list-skills.interface';
import type { MCPTool_SaveENVIToolWorkflow } from './http/mcp-tool-save-envi-tool-workflow.interface';
import type { MCPTool_SearchForFiles } from './http/mcp-tool-search-for-files.interface';
import type { MCPTool_SearchForRoutine } from './http/mcp-tool-search-for-routine.interface';
import type { MCPTool_SearchResources } from './http/mcp-tool-search-resources.interface';
import type { MCPTool_ControlIDLAndENVISession } from './idl/mcp-tool-control-idl-and-envi-session.interface';
import type { MCPTool_ControlIDLDebugger } from './idl/mcp-tool-control-idl-debugger.interface';
import type { MCPTool_CreateIDLNotebook } from './idl/mcp-tool-create-idl-notebook.interface';
import type { MCPTool_GetIDLState } from './idl/mcp-tool-get-idl-state.interface';
import type { MCPTool_ListENVIToolWorkflows } from './idl/mcp-tool-list-envi-tool-workflows.interface';
import type { MCPTool_OpenDatasetsInENVI } from './idl/mcp-tool-open-datasets-in-envi.interface';
import type { MCPTool_QueryDatasetWithENVI } from './idl/mcp-tool-query-dataset-with-envi.interface';
import type { MCPTool_QueryIDLSession } from './idl/mcp-tool-query-idl-session.interface';
import type { MCPTool_ReturnNotes } from './idl/mcp-tool-return-notes.interface';
import type { MCPTool_RunENVITool } from './idl/mcp-tool-run-envi-tool.interface';
import type { MCPTool_RunIDLCode } from './idl/mcp-tool-run-idl-code.interface';
import type { MCPTool_RunIDLFile } from './idl/mcp-tool-run-idl-file.interface';
import type { MCPTool_TakeENVIScreenshot } from './idl/mcp-tool-take-envi-screenshot.interface';
import type {
  MCPToolHTTPResponse_HTTP,
  MCPToolParams_HTTP,
  MCPTools_HTTP,
} from './mcp-tools-http.interface';
import type {
  MCPToolHTTPResponse_IDL,
  MCPToolParams_IDL,
  MCPToolResponse_IDL,
  MCPTools_IDL,
} from './mcp-tools-idl.interface';

/**
 * All MCP tools
 */
export type MCPTools = MCPTools_HTTP | MCPTools_IDL;

/**
 * All MCP tool parameters
 */
export type MCPToolParams<T extends MCPTools> = T extends MCPTools_HTTP
  ? MCPToolParams_HTTP<T>
  : T extends MCPTools_IDL
    ? MCPToolParams_IDL<T>
    : never;

/**
 * Payloads for all MCP messages
 */
export type MCPToolResponse<T extends MCPTools> = T extends MCPTools_IDL
  ? MCPToolResponse_IDL<T>
  : never;

/** What is the data type returned from our MCP call over HTTP */
export type MCPToolHTTPResponse<T extends MCPTools> = T extends MCPTools_HTTP
  ? MCPToolHTTPResponse_HTTP
  : T extends MCPTools_IDL
    ? MCPToolHTTPResponse_IDL
    : never;

/**
 * HTTP response from an MCP tool plus, for tools that run in IDL and succeed,
 * the parsed payload from the response content
 */
export type MCPToolParsedHTTPResponse<T extends MCPTools> = {
  /** Parsed IDL response, only set for IDL tools that didn't error */
  response?: T extends MCPTools_IDL ? MCPToolResponse<T> : never;
} & MCPToolHTTPResponse<T>;

/**
 * Strictly typed messages that we can send back and forth
 */
interface IMCPToolLookup {
  /** Control ENVI and IDL session */
  CONTROL_IDL_AND_ENVI_SESSION: MCPTool_ControlIDLAndENVISession;
  /** Control the IDL debugger (breakpoints, stepping) */
  CONTROL_IDL_DEBUGGER: MCPTool_ControlIDLDebugger;
  /** Create an ENVI Modeler workflow file */
  CREATE_ENVI_MODELER_WORKFLOW: MCPTool_CreateENVIModelerWorkflow;
  /** Create a folder on the local file system */
  CREATE_FOLDER: MCPTool_CreateFolder;
  /** Create an IDL Notebook */
  CREATE_IDL_NOTEBOOK: MCPTool_CreateIDLNotebook;
  /** Query parameters for tasks ENVI has */
  GET_ENVI_TOOL_PARAMETERS: MCPTool_GetENVIToolParameters;
  /** Get known ENVI workflow */
  GET_ENVI_TOOL_WORKFLOW: MCPTool_GetENVIToolWorkflow;
  /** Read-only inspection of IDL session state */
  GET_IDL_STATE: MCPTool_GetIDLState;
  /** Get a specific resource from the server */
  GET_RESOURCE: MCPTool_GetResource;
  /** Retrieve docs for a routine */
  GET_ROUTINE_DOCS: MCPTool_GetRoutineDocs;
  /** Get a skill (instructions, recipes, or workflows) from the server */
  GET_SKILL: MCPTool_GetSkill;
  /** List all resources */
  LIST_ALL_RESOURCES: MCPTool_ListAllResources;
  /** List known ENVI tool workflows */
  LIST_ENVI_TOOL_WORKFLOWS: MCPTool_ListENVIToolWorkflows;
  /** List ENVI's available tools */
  LIST_ENVI_TOOLS: MCPTool_ListENVITools;
  /** List all skills */
  LIST_SKILLS: MCPTool_ListSkills;
  /** Open a dataset in ENVI */
  OPEN_DATASETS_IN_ENVI: MCPTool_OpenDatasetsInENVI;
  /** Get additional information about a dataset */
  QUERY_DATASET_WITH_ENVI: MCPTool_QueryDatasetWithENVI;
  /** Query the IDL session without user-visible output */
  QUERY_IDL_SESSION: MCPTool_QueryIDLSession;
  /** RETURN NOTES FOR ENVI AND IDL TASKS */
  RETURN_NOTES: MCPTool_ReturnNotes;
  /** Run ENVI Task */
  RUN_ENVI_TOOL: MCPTool_RunENVITool;
  /** Run code in IDL */
  RUN_IDL_CODE: MCPTool_RunIDLCode;
  /** Run code in IDL that comes from a file */
  RUN_IDL_FILE: MCPTool_RunIDLFile;
  /** Save an ENVI Tool Workflow to disk */
  SAVE_ENVI_TOOL_WORKFLOW: MCPTool_SaveENVIToolWorkflow;
  /** Search a location for files */
  SEARCH_FOR_FILES: MCPTool_SearchForFiles;
  /** Search for a particular routine */
  SEARCH_FOR_ROUTINE: MCPTool_SearchForRoutine;
  /** Search all resources */
  SEARCH_RESOURCES: MCPTool_SearchResources;
  /** Take a screenshot of the ENVI display */
  TAKE_ENVI_SCREENSHOT: MCPTool_TakeENVIScreenshot;
}

/**
 * Lookup with types of messages
 */
export const MCP_TOOL_LOOKUP: IMCPToolLookup = {
  CONTROL_IDL_AND_ENVI_SESSION: 'control-idl-and-envi-session',
  CONTROL_IDL_DEBUGGER: 'control-idl-debugger',
  CREATE_ENVI_MODELER_WORKFLOW: 'create-envi-modeler-workflow',
  CREATE_FOLDER: 'create-folder',
  CREATE_IDL_NOTEBOOK: 'create-idl-notebook',
  GET_ENVI_TOOL_PARAMETERS: 'get-envi-tool-parameters',
  GET_ENVI_TOOL_WORKFLOW: 'get-envi-tool-workflow',
  GET_IDL_STATE: 'get-idl-state',
  GET_RESOURCE: 'get-resource',
  GET_ROUTINE_DOCS: 'get-routine-docs',
  GET_SKILL: 'get-skill',
  LIST_ALL_RESOURCES: 'list-all-resources',
  LIST_ENVI_TOOL_WORKFLOWS: 'list-envi-tool-workflows',
  LIST_ENVI_TOOLS: 'list-envi-tools',
  LIST_SKILLS: 'list-skills',
  OPEN_DATASETS_IN_ENVI: 'open-datasets-in-envi',
  QUERY_DATASET_WITH_ENVI: 'query-dataset-with-envi',
  QUERY_IDL_SESSION: 'query-idl-session',
  RETURN_NOTES: 'return-notes',
  RUN_ENVI_TOOL: 'run-envi-tool',
  RUN_IDL_CODE: 'run-idl-code',
  RUN_IDL_FILE: 'run-idl-file',
  SAVE_ENVI_TOOL_WORKFLOW: 'save-envi-tool-workflow',
  SEARCH_FOR_FILES: 'search-for-files',
  SEARCH_FOR_ROUTINE: 'search-for-routine',
  SEARCH_RESOURCES: 'search-resources',
  TAKE_ENVI_SCREENSHOT: 'take-envi-screenshot',
};

/**
 * Names of the tools that run in IDL, whose HTTP response content is the JSON
 * of `MCPToolResponse`
 */
export const MCP_TOOLS_IDL: ReadonlySet<string> = new Set<MCPTools_IDL>([
  MCP_TOOL_LOOKUP.CONTROL_IDL_AND_ENVI_SESSION,
  MCP_TOOL_LOOKUP.CONTROL_IDL_DEBUGGER,
  MCP_TOOL_LOOKUP.CREATE_IDL_NOTEBOOK,
  MCP_TOOL_LOOKUP.GET_IDL_STATE,
  MCP_TOOL_LOOKUP.LIST_ENVI_TOOL_WORKFLOWS,
  MCP_TOOL_LOOKUP.OPEN_DATASETS_IN_ENVI,
  MCP_TOOL_LOOKUP.QUERY_DATASET_WITH_ENVI,
  MCP_TOOL_LOOKUP.QUERY_IDL_SESSION,
  MCP_TOOL_LOOKUP.RETURN_NOTES,
  MCP_TOOL_LOOKUP.RUN_ENVI_TOOL,
  MCP_TOOL_LOOKUP.RUN_IDL_CODE,
  MCP_TOOL_LOOKUP.RUN_IDL_FILE,
  MCP_TOOL_LOOKUP.TAKE_ENVI_SCREENSHOT,
]);
