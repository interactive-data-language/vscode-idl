import * as YAML from 'yaml';

/**
 * Options for creating the contents of a SKILL.md file
 */
export interface IBuildSkillMarkdownOptions {
  /** Markdown instructions for the skill, without frontmatter */
  content: string;
  /** Description of what the skill does and when to use it */
  description: string;
  /** Name of the skill */
  name: string;
  /** Optional tags, saved as `metadata.tags` to follow the specification */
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

  if (options.tags && options.tags.length > 0) {
    frontmatter['metadata'] = { tags: options.tags.join(' ') };
  }

  /** No line folding so descriptions stay readable */
  const yaml = YAML.stringify(frontmatter, { lineWidth: 0 }).trimEnd();

  return `---\n${yaml}\n---\n${options.content}`;
}
