import * as YAML from 'yaml';

import { ParseSkillTags } from './parse-skill-tags';

/**
 * Parsed result containing extracted content and frontmatter metadata for a skill.
 */
export interface IParsedSkill {
  /**
   * Pre-approved tools from `allowed-tools` (experimental in the specification),
   * which is a space-separated string
   */
  allowedTools: string[];

  /** Environment requirements from `compatibility` */
  compatibility?: string;

  /** Skill content */
  content: string;

  /** Description of the skill */
  description: string;

  /** License name or reference to a bundled license file from `license` */
  license?: string;

  /**
   * Key-value pairs from `metadata` that we don't use ourselves. The
   * specification says values are strings, so numbers and booleans are
   * converted to strings. `tags` is not included, it is in `tags`.
   */
  metadata: Record<string, string>;

  /** Name of the skill */
  name: string;

  /**
   * Tags from `metadata.tags` (the spec location) and top-level `tags`.
   *
   * Unique when compared case-insensitively, keeps the authored casing
   */
  tags: string[];
}

/**
 * Regex matching YAML frontmatter blocks delimited by `---` at the start of a document.
 */
export const FRONTMATTER_REGEX = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/;

/**
 * Returns the trimmed string, or undefined when it isn't a non-empty string
 */
function ParseOptionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== ''
    ? value.trim()
    : undefined;
}

/**
 * Converts `metadata` into a map of strings, skipping values that aren't
 * scalars (and `tags`, which we parse separately)
 */
function ParseSkillMetadata(value: unknown): Record<string, string> {
  const metadata: Record<string, string> = {};

  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return metadata;
  }

  for (const [key, item] of Object.entries(value)) {
    if (key === 'tags') {
      continue;
    }
    if (
      typeof item === 'string' ||
      typeof item === 'number' ||
      typeof item === 'boolean'
    ) {
      metadata[key] = String(item);
    }
  }

  return metadata;
}

/**
 * Converts `allowed-tools` into a list of tools. The specification uses a
 * space-separated string, but we also accept a YAML array.
 */
function ParseAllowedTools(value: unknown): string[] {
  const items =
    typeof value === 'string'
      ? [value]
      : Array.isArray(value)
        ? value.filter((item): item is string => typeof item === 'string')
        : [];

  return items.flatMap((item) => item.split(/\s+/)).filter((tool) => tool);
}

/**
 * Parses agentskills.io YAML frontmatter header from markdown skill text.
 * Strips the frontmatter block from the body content and returns normalized metadata.
 */
export function ParseSkillFrontmatter(
  rawContent: string,
  defaultName: string,
): IParsedSkill {
  const match = rawContent.match(FRONTMATTER_REGEX);

  // default metadata
  const skill: IParsedSkill = {
    allowedTools: [],
    name: defaultName,
    description: '',
    content: '',
    metadata: {},
    tags: [],
  };

  // if no frontmatter, return rawContent
  if (!match) {
    return skill;
  }

  // attempt to parse and replace values in metadata
  try {
    const parsed = YAML.parse(match[1]);
    if (parsed && typeof parsed === 'object') {
      if (typeof parsed.name === 'string' && parsed.name.trim() !== '') {
        skill.name = parsed.name.trim();
      }
      if (typeof parsed.description === 'string') {
        skill.description = parsed.description.trim();
      }

      skill.license = ParseOptionalString(parsed.license);
      skill.compatibility = ParseOptionalString(parsed.compatibility);
      skill.metadata = ParseSkillMetadata(parsed.metadata);
      skill.allowedTools = ParseAllowedTools(parsed['allowed-tools']);

      skill.tags = ParseSkillTags([
        ...ParseSkillTags(parsed.metadata?.tags),
        ...ParseSkillTags(parsed.tags),
      ]);
    }
  } catch {
    // If parsing fails, fall back to default metadata
  }

  return {
    ...skill,
    content: rawContent.substring(match[0].length),
  };
}
