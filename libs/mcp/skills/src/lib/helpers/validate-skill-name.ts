/**
 * Maximum length for a skill name from the agentskills.io specification
 */
export const SKILL_NAME_MAX_LENGTH = 64;

/**
 * Lower-case letters, numbers, and single hyphens (not at the start or end)
 */
const SKILL_NAME_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/**
 * Validates a skill name against the agentskills.io specification.
 *
 * Returns a message that explains the problem or `undefined` if the name is valid.
 */
export function ValidateSkillName(name: string): string | undefined {
  switch (true) {
    case name.length === 0:
      return 'Skill names cannot be empty.';
    case name.length > SKILL_NAME_MAX_LENGTH:
      return `Skill names cannot be longer than ${SKILL_NAME_MAX_LENGTH} characters.`;
    case !SKILL_NAME_REGEX.test(name):
      return 'Skill names may only contain lower-case letters, numbers, and hyphens. They cannot start or end with a hyphen or have consecutive hyphens.';
    default:
      return undefined;
  }
}
