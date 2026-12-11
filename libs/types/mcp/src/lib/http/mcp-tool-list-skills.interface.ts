/**
 * List Skills
 */
export type MCPTool_ListSkills = 'list-skills';

/**
 * Parameters for List Skills
 */
export interface MCPToolParams_ListSkills {
  /**
   * Only return skills that have all of these tags (case-insensitive).
   *
   * Skills tagged "ENVI" are only listed when this includes "ENVI"
   */
  tags?: string[];
}

/**
 * Response for List Skills
 */
export type MCPToolResponse_ListSkills = { [key: string]: string };
