import type { ChatInstructionOption } from './chat-types.interface';

/**
 * Response for GET /api/config/list/instructions
 */
export type ListAgentInstructionsResponse =
  WithEnabled<ChatInstructionOption>[];

/**
 * Common shape for items returned from list routes
 */
export interface IListItem {
  /** Optional description */
  description?: string;
  /** Unique ID for the item */
  id: string;
  /** Display name */
  name: string;
}

/**
 * Adds whether an item is enabled (allowed by the current configuration)
 */
export type WithEnabled<T> = {
  /** True if the item is allowed by the current configuration filters */
  enabled: boolean;
} & T;

/**
 * Item returned for a skill
 */
export interface IAgentSkillListItem extends IListItem {
  /**
   * Tags from the skill, like "ENVI" and "SAR".
   *
   * Compare these case-insensitively, they keep the casing from the skill.
   */
  tags: string[];
}

/**
 * Response for GET /api/config/list/agent-skills
 *
 * All skills with their descriptions and tags, including ones that are not
 * listed by default (like ENVI Tool Workflows, which have the tag "ENVI")
 */
export type ListAgentSkillsResponse = WithEnabled<IAgentSkillListItem>[];

/**
 * Response for GET /api/config/list/idl-locations
 *
 * Available IDL installs that match our version requirement
 */
export type ListIDLLocationsResponse = WithEnabled<{ name: string }>[];

/**
 * Details for a tool on the MCP server
 */
export interface IMCPToolListItem {
  /** Full description */
  description: string;
  /** Optional icons */
  icons?: {
    src: string;
    mimeType?: string;
    sizes?: string[];
    theme?: 'dark' | 'light';
  }[];
  /** Tool ID (the name it is registered with) */
  id: string;
  /** Display title */
  title: string;
}

/**
 * Response for GET /api/config/list/mcp-tools
 *
 * Details for the tools the MCP server has
 */
export type ListMCPToolsResponse = WithEnabled<IMCPToolListItem>[];

/**
 * Response for GET /api/config/list/envi-tools
 *
 * ENVI tools with their descriptions
 */
export type ListENVIToolsResponse = WithEnabled<IListItem>[];
