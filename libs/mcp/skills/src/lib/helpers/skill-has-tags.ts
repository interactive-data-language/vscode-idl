/**
 * Returns true if a skill has every one of the required tags
 *
 * Tags are compared case-insensitively
 */
export function SkillHasTags(skillTags: string[], required: string[]): boolean {
  const lc = new Set(skillTags.map((tag) => tag.toLowerCase()));
  return required.every((tag) => lc.has(tag.toLowerCase()));
}
