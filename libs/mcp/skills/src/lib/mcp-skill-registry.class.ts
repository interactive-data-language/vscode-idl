import { IDL_MCP_LOG, type LogManager } from '@idl/logger';
import {
  type AnalyticsRepositoryRegistry,
  LatestPackages,
  PackageSource,
} from '@idl/mcp/analytics-repository';
import { RegistryLocationHelpers, RuleBasedFilter } from '@idl/mcp/shared';
import type { IAnalyticRepository_ServerPackage } from '@idl/types/analytics-repository';
import { existsSync, readdirSync, readFileSync } from 'fs';
import { basename, dirname, join } from 'path';

import { GetSkillSpecWarnings } from './helpers/get-skill-spec-warnings';
import { ParseSkillFrontmatter } from './helpers/parse-skill-frontmatter';
import { ParseSkillTags } from './helpers/parse-skill-tags';
import { SkillHasTags } from './helpers/skill-has-tags';
import type {
  IMCPSkillListOptions,
  IMCPSkillRegistryOptions,
  ISkill,
  ISkillListItem,
} from './mcp-skill-registry.interface';

/**
 * Standard skill file name per agentskills.io
 */
export const SKILL_FILE_NAME = 'SKILL.md';

/**
 * A folder that we scan for skills
 */
interface ISkillFolder {
  /** Path to the folder that has one sub-folder for each skill */
  path: string;
  /** If true, skills from this folder replace skills with the same name */
  replace: boolean;
}

/**
 * Helper class that tracks and manages access to skills
 */
export class MCPSkillRegistry {
  /** Object class that handles filtering items from the task registry */
  filters = new RuleBasedFilter();

  /**
   * Lower-case tags that hide skills from listings unless they are requested
   */
  hiddenTags = new Set<string>();

  /**
   * Folders that we scan for skills, in the order they were added
   *
   * We scan them again when listing so that skills which are added or removed
   * on disk stay in sync, there is no file watcher
   */
  private folders: ISkillFolder[] = [];

  /**
   * Logger
   */
  private logger?: LogManager;

  /**
   * Warnings we last logged by skill, so we only report again when they change
   * because we re-scan folders often
   */
  private reportedWarnings: { [key: string]: string } = {};

  /**
   * Optional analytics repositories that we pull skills from
   */
  private repository?: AnalyticsRepositoryRegistry;

  /**
   * Lookup of skills
   *
   * Key is the lower-case name, value is all information we need for skills
   */
  private skills: { [key: string]: ISkill } = {};

  constructor(options: IMCPSkillRegistryOptions = {}) {
    const { repository, filters, hiddenTags, logger } = options;
    this.logger = logger;
    this.repository = repository;
    if (filters !== undefined) {
      this.filters.updateFilters(filters);
    }
    for (const tag of hiddenTags ?? []) {
      this.hiddenTags.add(tag.toLowerCase());
    }
  }

  /**
   * Adds a skill to the registry
   */
  addSkill(info: { tags?: string[] } & Omit<ISkill, 'tags'>) {
    this.skills[info.name.toLowerCase()] = {
      ...info,
      tags: ParseSkillTags(info.tags),
    };
  }

  /**
   * Adds a skill from a SKILL.md file on disk and returns the skill if we
   * were able to load it
   *
   * Unless it is in a folder we track, the skill stays until it is replaced
   */
  addSkillFromFile(filePath: string, defaultName?: string): ISkill | undefined {
    const skill = this.readSkillFile(filePath, defaultName);
    if (skill !== undefined) {
      this.skills[skill.name.toLowerCase()] = skill;
    }
    return skill;
  }

  /**
   * Gets a skill's markdown content by name.
   *
   * Returns empty string if no matching skill is found or we can't retrieve it.
   */
  async getSkill(name: string): Promise<string> {
    const skill = this.findSkill(name);

    if (skill === undefined) {
      return '';
    }

    const rawContent = RegistryLocationHelpers.retrieveContent(
      skill.location,
      'agent_skills',
      skill.name,
    );

    /**
     * Return full content with header which has helpful information
     */
    return rawContent;
  }

  /**
   * Checks if a skill exists in the registry
   *
   * Hidden tags do not matter, hidden skills can still be retrieved by name
   */
  hasSkill(name: string): boolean {
    return this.findSkill(name) !== undefined;
  }

  /**
   * Refreshes skills from folders and analytics repositories (if configured)
   * and returns the descriptions for all registered skills, by name.
   *
   * If we can't reach the repositories, we log and keep the current skills.
   */
  async list(
    options?: IMCPSkillListOptions,
  ): Promise<{ [key: string]: string }> {
    const descriptions: { [key: string]: string } = {};

    for (const item of await this.listDetails(options)) {
      descriptions[item.name] = item.description;
    }

    return descriptions;
  }

  /**
   * Same as `list()`, but includes the tags for each skill
   */
  async listDetails(options?: IMCPSkillListOptions): Promise<ISkillListItem[]> {
    this.refreshFolders();
    await this.refreshRepository();

    return this.selectSkills(options).map((skill) => ({
      name: skill.name,
      description: skill.description,
      tags: [...skill.tags],
    }));
  }

  /**
   * Loads skills from a folder by scanning subdirectories for SKILL.md files
   * (following the agentskills.io specification).
   *
   * We keep track of the folder and scan it again when listing skills. The
   * folder does not need to exist yet.
   *
   * Skills that are already registered win name conflicts, unless `replace`
   * is true.
   */
  loadSkillsFromFolder(folderPath: string, replace = false) {
    let folder = this.folders.find((item) => item.path === folderPath);

    if (folder === undefined) {
      folder = { path: folderPath, replace };
      this.folders.push(folder);
    }

    this.scanFolder(folder);
  }

  /**
   * Sets the logger used to report problems, like reaching analytics repositories
   */
  setLogger(logger?: LogManager) {
    this.logger = logger;
  }

  /**
   * Finds a skill by name
   *
   * If we don't have the skill, or its file is gone, then we check the folders
   * again in case they changed
   */
  private findSkill(name: string): ISkill | undefined {
    const lc = name.toLowerCase();
    const found = this.skills[lc];

    const isStale =
      found !== undefined &&
      found.location.type === 'file' &&
      !existsSync(found.location.meta.path);

    if ((found !== undefined && !isStale) || this.folders.length === 0) {
      return found;
    }

    this.refreshFolders();
    return this.skills[lc];
  }

  /**
   * Reads and parses a SKILL.md file
   */
  private readSkillFile(
    filePath: string,
    defaultName?: string,
    folder?: string,
  ): ISkill | undefined {
    try {
      const content = readFileSync(filePath, 'utf-8');
      const fallbackName = defaultName || basename(dirname(filePath));
      const parsed = ParseSkillFrontmatter(content, fallbackName);

      // only skills in skill folders have to match the name of their folder
      this.reportSpecWarnings(
        filePath,
        GetSkillSpecWarnings(content, folder ? fallbackName : undefined),
      );

      return {
        name: parsed.name,
        description: parsed.description,
        license: parsed.license,
        compatibility: parsed.compatibility,
        metadata: parsed.metadata,
        allowedTools: parsed.allowedTools,
        tags: parsed.tags,
        folder,
        location: {
          type: 'file',
          meta: {
            path: filePath,
          },
        },
      };
    } catch (err) {
      this.logger?.log({
        log: IDL_MCP_LOG,
        type: 'error',
        content: [`Failed to load skill from file: ${filePath}`, err],
      });
      return undefined;
    }
  }

  /**
   * Removes everything that we found in a folder and scans all of the folders
   * again, so we pick up added skills and drop removed skills
   */
  private refreshFolders() {
    if (this.folders.length === 0) {
      return;
    }

    for (const key of Object.keys(this.skills)) {
      if (this.skills[key].folder !== undefined) {
        delete this.skills[key];
      }
    }

    for (const folder of this.folders) {
      this.scanFolder(folder);
    }
  }

  /**
   * Refreshes skills from analytics repositories, if we have any
   */
  private async refreshRepository() {
    if (!this.repository) {
      return;
    }

    try {
      this.replaceRepositorySkills(
        await this.repository.getAgentSkillPackages(),
      );
    } catch (err) {
      this.logger?.log({
        log: IDL_MCP_LOG,
        type: 'error',
        content: ['Unable to refresh skills from analytics repositories', err],
      });
    }
  }

  /**
   * Removes all skills that came from a repository and replaces them with
   * the latest version of each package.
   *
   * Skills that come from local files or memory always win name conflicts
   */
  private replaceRepositorySkills(
    packages: IAnalyticRepository_ServerPackage[],
  ) {
    // remove everything we got from a repository
    for (const key of Object.keys(this.skills)) {
      if (this.skills[key].location.type === 'repository') {
        delete this.skills[key];
      }
    }

    for (const item of LatestPackages(packages)) {
      const skills = item.package.metadata.agent_skills || {};

      for (const name of Object.keys(skills)) {
        // local skills win
        if (name.toLowerCase() in this.skills) {
          continue;
        }

        const parsed = ParseSkillFrontmatter(skills[name], name);

        this.reportSpecWarnings(
          `repository: ${name}`,
          GetSkillSpecWarnings(skills[name]),
        );

        this.addSkill({
          name,
          description: parsed.description,
          license: parsed.license,
          compatibility: parsed.compatibility,
          metadata: parsed.metadata,
          allowedTools: parsed.allowedTools,
          tags: parsed.tags,
          location: {
            type: 'repository',
            meta: {
              package: item.package,
              url: PackageSource(item),
              version: item.package.version,
            },
          },
        });
      }
    }
  }

  /**
   * Logs a warning when a skill doesn't follow the agentskills.io specification
   *
   * @param source File path or other unique ID for the skill
   */
  private reportSpecWarnings(source: string, warnings: string[]) {
    const key = warnings.join('\n');

    if (this.reportedWarnings[source] === key) {
      return;
    }

    if (warnings.length === 0) {
      delete this.reportedWarnings[source];
      return;
    }

    this.reportedWarnings[source] = key;
    this.logger?.log({
      log: IDL_MCP_LOG,
      type: 'warn',
      content: [
        `Skill does not follow the agent skills specification (${source}), it will still be used:`,
        ...warnings.map((warning) => `  - ${warning}`),
      ],
    });
  }

  /**
   * Adds skills from a folder that has a sub-folder for each skill
   */
  private scanFolder(folder: ISkillFolder) {
    if (!existsSync(folder.path)) {
      return;
    }

    try {
      for (const entry of readdirSync(folder.path)) {
        const skillFilePath = join(folder.path, entry, SKILL_FILE_NAME);

        if (!existsSync(skillFilePath)) {
          continue;
        }

        const skill = this.readSkillFile(skillFilePath, entry, folder.path);
        if (skill === undefined) {
          continue;
        }

        // earlier skills win, except for repositories because they always lose
        const existing = this.skills[skill.name.toLowerCase()];
        if (
          !folder.replace &&
          existing !== undefined &&
          existing.location.type !== 'repository'
        ) {
          continue;
        }

        this.skills[skill.name.toLowerCase()] = skill;
      }
    } catch (err) {
      this.logger?.log({
        log: IDL_MCP_LOG,
        type: 'error',
        content: [`Failed to load skills from folder: ${folder.path}`, err],
      });
    }
  }

  /**
   * Gets the skills that pass filters, have the requested tags, and do not have
   * a hidden tag that was not requested
   */
  private selectSkills(options?: IMCPSkillListOptions): ISkill[] {
    const requested = (options?.tags ?? []).map((tag) => tag.toLowerCase());

    return Object.values(this.skills).filter((skill) => {
      switch (true) {
        case !options?.ignoreFilters &&
          !this.filters.isAllowedByFilters(skill.name):
          return false;
        case !SkillHasTags(skill.tags, requested):
          return false;
        case !options?.includeHidden &&
          skill.tags.some((tag) => {
            const lc = tag.toLowerCase();
            return this.hiddenTags.has(lc) && !requested.includes(lc);
          }):
          return false;
        default:
          return true;
      }
    });
  }
}
