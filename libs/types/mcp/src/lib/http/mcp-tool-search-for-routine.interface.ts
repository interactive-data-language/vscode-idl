import type {
  ENVIToolRoutineType,
  GetRoutineDocsRoutineType,
} from './mcp-tool-get-routine-docs.interface';

/**
 * Find matching routine names
 */
export type MCPTool_SearchForRoutine = 'search-for-routine';

/**
 * Parameters for routines to search for
 */
export interface MCPToolParams_SearchForRoutine {
  /** Maximum number of fuzzy matches returned per query and routine type */
  limit?: number;

  /** Routines to search for */
  routines: {
    routineName: string;
    type: 'All' | ENVIToolRoutineType | GetRoutineDocsRoutineType;
  }[];
}
