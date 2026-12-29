import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import * as YAML from 'yaml';

import { GetSkillSpecWarnings } from './helpers/get-skill-spec-warnings';
import { ParseSkillFrontmatter } from './helpers/parse-skill-frontmatter';
import { ValidateSkillName } from './helpers/validate-skill-name';
import { MCPSkillRegistry } from './mcp-skill-registry.class';

const SKILLS_FOLDER = join(__dirname, '../../../../../resources/agents/skills');

/** Bundled ENVI skills */
const ENVI_SKILLS_FOLDER = join(SKILLS_FOLDER, 'envi');

/** Bundled SARscape skills */
const SAR_SKILLS_FOLDER = join(SKILLS_FOLDER, 'sar');

/** Lists skill folders */
function ListSkills(folder: string) {
  return existsSync(folder)
    ? readdirSync(folder, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
    : [];
}

/** Skill name and folder for all ENVI and SAR skills */
const SKILLS: [string, string][] = [
  ...ListSkills(ENVI_SKILLS_FOLDER).map((name): [string, string] => [
    name,
    ENVI_SKILLS_FOLDER,
  ]),
  ...ListSkills(SAR_SKILLS_FOLDER).map((name): [string, string] => [
    name,
    SAR_SKILLS_FOLDER,
  ]),
];

const FOLDERS = SKILLS.map(([name]) => name);

describe('Bundled core skills', () => {
  const folders = ['core', 'idl'].map((name) => join(SKILLS_FOLDER, name));
  const cases = folders.flatMap((folder) =>
    ListSkills(folder).map((name): [string, string] => [name, folder]),
  );

  it.each(cases)('"%s" has no specification warnings', (name, folder) => {
    const raw = readFileSync(join(folder, name, 'SKILL.md'), 'utf-8');
    expect(GetSkillSpecWarnings(raw, name)).toEqual([]);
  });
});

describe('Bundled ENVI skills', () => {
  it('has skills', () => {
    expect(FOLDERS.length).toBeGreaterThan(0);
  });

  it.each(SKILLS)(
    '"%s" follows the agentskills.io specification',
    (name, folder) => {
      const file = join(folder, name, 'SKILL.md');
      expect(existsSync(file)).toBe(true);

      const raw = readFileSync(file, 'utf-8');
      const parsed = ParseSkillFrontmatter(raw, '');

      // folder and name match, name is valid
      expect(parsed.name).toEqual(name);
      expect(ValidateSkillName(parsed.name)).toBeUndefined();

      // description and content
      expect(parsed.description.length).toBeGreaterThan(0);
      expect(parsed.description.length).toBeLessThanOrEqual(1024);
      expect(parsed.content.trim().length).toBeGreaterThan(0);

      // tags are in metadata as a string
      const frontmatter = YAML.parse(
        /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(raw)?.[1] ?? '',
      );
      expect(typeof frontmatter.metadata.tags).toBe('string');
      expect(frontmatter.tags).toBeUndefined();

      // no warnings when we load the skill
      expect(GetSkillSpecWarnings(raw, name)).toEqual([]);
    },
  );

  it('lists ENVI and SAR skills by tag only, and never together', async () => {
    const registry = new MCPSkillRegistry({ hiddenTags: ['ENVI', 'SAR'] });
    registry.loadSkillsFromFolder(ENVI_SKILLS_FOLDER);
    registry.loadSkillsFromFolder(SAR_SKILLS_FOLDER);

    const sarFolders = FOLDERS.filter((name) => name.startsWith('sarscape-'));
    const enviFolders = FOLDERS.filter((name) => !name.startsWith('sarscape-'));

    expect(Object.keys(await registry.list())).toEqual([]);
    expect(Object.keys(await registry.list({ tags: ['ENVI'] })).sort()).toEqual(
      enviFolders.sort(),
    );
    expect(Object.keys(await registry.list({ tags: ['sar'] })).sort()).toEqual(
      sarFolders.sort(),
    );
  });

  it.each(SKILLS)('"%s" has the right tags', (name, folder) => {
    const parsed = ParseSkillFrontmatter(
      readFileSync(join(folder, name, 'SKILL.md'), 'utf-8'),
      '',
    );

    // SARscape skills are prefixed and only have the SAR tag, nothing else has it
    expect(parsed.tags).toEqual(
      name.startsWith('sarscape-') ? ['SAR'] : ['ENVI'],
    );
  });
});
