/**
 * Type when searching for routine docs
 */
export type GetRoutineDocsRoutineType =
  | 'Function'
  | 'FunctionMethod'
  | 'Procedure'
  | 'ProcedureMethod'
  | 'StructureOrClassDefinition'
  | 'SystemVariable';

/**
 * Routine type to look up an ENVI Tool by its name (e.g. "ISODataClassification")
 * instead of the "ENVI<Name>Task" function
 */
export type ENVIToolRoutineType = 'ENVITool';

/**
 * Search global tokens for routine
 */
export type MCPTool_GetRoutineDocs = 'get-routine-docs';

/**
 * Parameters for routines to return docs for
 */
export interface MCPToolParams_GetRoutineDocs {
  /** Routines to return */
  routines: {
    routineName: string;
    type: ENVIToolRoutineType | GetRoutineDocsRoutineType;
  }[];
}
