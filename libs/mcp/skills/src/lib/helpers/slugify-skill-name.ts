import { SKILL_NAME_MAX_LENGTH } from './validate-skill-name';

/**
 * Converts a title, like the names we used for ENVI Tool Workflows, into a
 * skill name that follows the agentskills.io specification.
 *
 * Returns an empty string if there is nothing left that we can use.
 */
export function SlugifySkillName(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+/, '')
    .substring(0, SKILL_NAME_MAX_LENGTH)
    .replace(/-+$/, '');
}
