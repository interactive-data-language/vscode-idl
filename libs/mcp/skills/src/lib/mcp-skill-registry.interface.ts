import type { LogManager } from '@idl/logger';
import type { AnalyticsRepositoryRegistry } from '@idl/mcp/analytics-repository';
import type {
  IRegistryListOptions,
  IRuleBasedFilters,
  RegistryLocation,
  RegistryLocation_File,
  RegistryLocation_Memory,
  RegistryLocation_Repository,
} from '@idl/mcp/shared';

/**
 * Well-known skill tags
 *
 * Tags are compared case-insensitively
 */
export const SKILL_TAGS = {
  /** Skills that guide the use of ENVI, hidden from default skill listings */
  ENVI: 'ENVI',
  /** Skills that need SARscape */
  SAR: 'SAR',
} as const;

/**
 * Options for creating a skill registry
 */
export interface IMCPSkillRegistryOptions {
  /** Initial whitelist and blacklist */
  filters?: Partial<IRuleBasedFilters>;
  /**
   * Skills with any of these tags are left out of listings unless `tags` are
   * requested or `includeHidden` is set. Compared case-insensitively.
   */
  hiddenTags?: string[];
  /** Logger for reporting problems */
  logger?: LogManager;
  /** Analytics repositories to pull skills from */
  repository?: AnalyticsRepositoryRegistry;
}

/**
 * Options when listing skills
 */
export interface IMCPSkillListOptions extends IRegistryListOptions {
  /**
   * If true, skills with hidden tags are included in the results
   */
  includeHidden?: boolean;
  /**
   * Only skills that have all of these tags are returned (case-insensitive).
   *
   * When tags are requested, skills with hidden tags are included
   */
  tags?: string[];
}

/**
 * Registered skill entry in the skill registry
 */
export interface ISkill {
  /** Description for when the skill should be used */
  description: string;
  /**
   * Folder that we found the skill in, which is how we know what to remove
   * when we scan folders again
   */
  folder?: string;
  /** Location of the skill content */
  location: RegistryLocation<
    | RegistryLocation_File
    | RegistryLocation_Memory
    | RegistryLocation_Repository
  >;
  /** Name / ID of the skill, matched case-insensitively */
  name: string;
  /** Tags from the skill's frontmatter, authored casing */
  tags: string[];
}

/**
 * Skill information that we return when listing skills
 */
export interface ISkillListItem {
  /** Description for when the skill should be used */
  description: string;
  /** Name / ID of the skill */
  name: string;
  /** Tags for the skill */
  tags: string[];
}
