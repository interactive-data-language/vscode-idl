import * as YAML from 'yaml';

/**
 * Options for creating the contents of a SKILL.md file
 */
export interface IBuildSkillMarkdownOptions {
  /** Pre-approved tools, saved as a space-separated `allowed-tools` string */
  allowedTools?: string[];
  /** Environment requirements */
  compatibility?: string;
  /** Markdown instructions for the skill, without frontmatter */
  content: string;
  /** Description of what the skill does and when to use it */
  description: string;
  /** License name or reference to a bundled license file */
  license?: string;
  /** Additional string key-value pairs saved in `metadata` */
  metadata?: Record<string, string>;
  /** Name of the skill */
  name: string;
  /** Optional tags, saved as a comma-separated string in `metadata.tags` (i.e. `ENVI, SAR`) */
  tags?: string[];
}

/**
 * Creates the contents of a SKILL.md file that follows the agentskills.io
 * specification.
 */
export function BuildSkillMarkdown(
  options: IBuildSkillMarkdownOptions,
): string {
  /** Frontmatter, in the order we want in the file */
  const frontmatter: Record<string, unknown> = {
    name: options.name,
    description: options.description,
  };

  if (options.license) {
    frontmatter['license'] = options.license;
  }

  if (options.compatibility) {
    frontmatter['compatibility'] = options.compatibility;
  }

  const metadata: Record<string, unknown> = { ...options.metadata };

  if (options.tags && options.tags.length > 0) {
    metadata['tags'] = options.tags.join(', ');
  }

  if (Object.keys(metadata).length > 0) {
    frontmatter['metadata'] = metadata;
  }

  if (options.allowedTools && options.allowedTools.length > 0) {
    frontmatter['allowed-tools'] = options.allowedTools.join(' ');
  }

  /** No line folding so descriptions stay readable */
  const yaml = YAML.stringify(frontmatter, {
    lineWidth: 0,
  }).trimEnd();

  return `---\n${yaml}\n---\n${options.content}`;
}
