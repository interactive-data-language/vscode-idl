import * as YAML from 'yaml';

import { FRONTMATTER_REGEX } from './parse-skill-frontmatter';
import { ValidateSkillName } from './validate-skill-name';

/** Maximum length of `description` in the agentskills.io specification */
export const SKILL_DESCRIPTION_MAX_LENGTH = 1024;

/** Maximum length of `compatibility` in the agentskills.io specification */
export const SKILL_COMPATIBILITY_MAX_LENGTH = 500;

/** Fields we accept at the top level of the frontmatter */
const KNOWN_FIELDS = new Set([
  'name',
  'description',
  'license',
  'compatibility',
  'metadata',
  'allowed-tools',
]);

/**
 * Finds problems with the frontmatter of a skill compared to the
 * agentskills.io specification (https://agentskills.io/specification).
 *
 * Skills with problems still load, we just report what we found. Tags go in
 * `metadata.tags` as a comma-separated string (i.e. `ENVI, SAR`) because
 * metadata values must be strings.
 *
 * @param rawContent Full content of the SKILL.md file
 * @param directoryName Name of the folder the skill is in, which must match
 * the skill name. Skip when the skill didn't come from a skill folder.
 * @returns Messages for each problem, empty when the skill follows the specification
 */
export function GetSkillSpecWarnings(
  rawContent: string,
  directoryName?: string,
): string[] {
  const match = rawContent.match(FRONTMATTER_REGEX);
  if (!match) {
    return ['Missing YAML frontmatter, "name" and "description" are required'];
  }

  let parsed: unknown;
  try {
    parsed = YAML.parse(match[1]);
  } catch (err) {
    return [
      `Frontmatter is not valid YAML: ${err instanceof Error ? err.message : String(err)}`,
    ];
  }

  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return ['Frontmatter must be a YAML map of fields'];
  }

  const fields = parsed as Record<string, unknown>;
  const warnings: string[] = [];

  // name
  const name = fields['name'];
  if (typeof name !== 'string' || name.trim() === '') {
    warnings.push('"name" is required and must be a string');
  } else {
    const problem = ValidateSkillName(name.trim());
    if (problem !== undefined) {
      warnings.push(`Invalid "name" ("${name}"): ${problem}`);
    }
    if (directoryName !== undefined && name.trim() !== directoryName) {
      warnings.push(
        `"name" ("${name}") must match the name of the skill folder ("${directoryName}")`,
      );
    }
  }

  // description
  const description = fields['description'];
  if (typeof description !== 'string' || description.trim() === '') {
    warnings.push('"description" is required and must be a non-empty string');
  } else if (description.trim().length > SKILL_DESCRIPTION_MAX_LENGTH) {
    warnings.push(
      `"description" is ${description.trim().length} characters, the maximum is ${SKILL_DESCRIPTION_MAX_LENGTH}`,
    );
  }

  // license
  if ('license' in fields && typeof fields['license'] !== 'string') {
    warnings.push('"license" must be a string');
  }

  // compatibility
  const compatibility = fields['compatibility'];
  if ('compatibility' in fields) {
    if (typeof compatibility !== 'string' || compatibility.trim() === '') {
      warnings.push('"compatibility" must be a non-empty string');
    } else if (compatibility.trim().length > SKILL_COMPATIBILITY_MAX_LENGTH) {
      warnings.push(
        `"compatibility" is ${compatibility.trim().length} characters, the maximum is ${SKILL_COMPATIBILITY_MAX_LENGTH}`,
      );
    }
  }

  // metadata
  const metadata = fields['metadata'];
  if ('metadata' in fields) {
    if (
      metadata === null ||
      typeof metadata !== 'object' ||
      Array.isArray(metadata)
    ) {
      warnings.push('"metadata" must be a map of string keys to string values');
    } else {
      for (const [key, value] of Object.entries(metadata)) {
        if (typeof value !== 'string') {
          warnings.push(
            key === 'tags'
              ? '"metadata.tags" must be a comma-separated string (i.e. "ENVI, SAR"), not an array'
              : `"metadata.${key}" must be a string`,
          );
        }
      }
    }
  }

  // allowed-tools
  if (
    'allowed-tools' in fields &&
    typeof fields['allowed-tools'] !== 'string'
  ) {
    warnings.push('"allowed-tools" must be a space-separated string');
  }

  // everything else
  for (const key of Object.keys(fields)) {
    if (!KNOWN_FIELDS.has(key)) {
      warnings.push(
        key === 'tags'
          ? '"tags" should be in "metadata" as "metadata.tags"'
          : `Unknown field "${key}", use "metadata" for custom values`,
      );
    }
  }

  return warnings;
}
