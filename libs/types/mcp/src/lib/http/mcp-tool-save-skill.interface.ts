/**
 * Save a skill to disk for re-use
 */
export type MCPTool_SaveSkill = 'save-skill';

/**
 * Parameters for Save Skill
 */
export interface MCPToolParams_SaveSkill {
  /** Markdown instructions for the skill, without frontmatter */
  content: string;
  /** Description of what the skill does and when to use it */
  description: string;
  /** Name of the skill, lower-case letters, numbers, and hyphens */
  name: string;
  /** Optional tags, such as "ENVI" for skills that guide the use of ENVI */
  tags?: string[];
}

/**
 * Response for Save Skill
 */
export interface MCPToolResponse_SaveSkill {
  /** The absolute path to the saved SKILL.md file */
  filePath?: string;
}
