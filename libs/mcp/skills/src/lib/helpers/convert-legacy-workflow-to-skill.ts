import { BuildSkillMarkdown } from './build-skill-markdown';
import { ParseSkillFrontmatter } from './parse-skill-frontmatter';
import { ParseSkillTags } from './parse-skill-tags';
import { SlugifySkillName } from './slugify-skill-name';

/**
 * Matches a frontmatter block at the start of a document, same as the skill parser
 */
const HAS_FRONTMATTER_REGEX = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/;

/**
 * Skill that was created from a legacy ENVI Tool Workflow
 */
export interface IConvertedLegacyWorkflow {
  /** Contents of the SKILL.md file */
  markdown: string;
  /** Name of the skill, which is also the name of its folder */
  name: string;
}

/**
 * Converts a legacy ENVI Tool Workflow, which used to be a markdown file where the
 * file name was the title, into the contents of a SKILL.md file.
 *
 * The skill is tagged "ENVI", or "SAR" instead for the workflows that need SARscape.
 *
 * Returns undefined if the title can't be turned into a skill name.
 */
export function ConvertLegacyWorkflowToSkill(
  title: string,
  content: string,
): IConvertedLegacyWorkflow | undefined {
  const name = SlugifySkillName(title);

  if (name === '') {
    return undefined;
  }

  // workflows should not have had frontmatter, but keep what is there if they did
  const parsed = ParseSkillFrontmatter(content, name);
  const body = HAS_FRONTMATTER_REGEX.test(content) ? parsed.content : content;

  /** Skills that need SARscape are not tagged ENVI so that they are listed separately */
  const isSAR = /^sarscape\b/i.test(title.trim());
  const tags = ParseSkillTags([isSAR ? 'SAR' : 'ENVI', ...parsed.tags]);

  return {
    name,
    markdown: BuildSkillMarkdown({
      name,
      description: (
        parsed.description ||
        `${isSAR ? 'Requires SARscape.' : 'ENVI skill:'} ${title.trim()}`
      ).substring(0, 1024),
      tags,
      content: body,
    }),
  };
}
