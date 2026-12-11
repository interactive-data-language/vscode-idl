import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import * as YAML from 'yaml';

import { ParseSkillFrontmatter } from './helpers/parse-skill-frontmatter';
import { SkillHasTags } from './helpers/skill-has-tags';
import { ValidateSkillName } from './helpers/validate-skill-name';
import { MCPSkillRegistry } from './mcp-skill-registry.class';

/** Bundled ENVI skills that are copied here by `build.pro` in the ENVI/IDL MCP tools repo */
const ENVI_SKILLS_FOLDER = join(
  __dirname,
  '../../../../../resources/agents/envi-skills',
);

const FOLDERS = existsSync(ENVI_SKILLS_FOLDER)
  ? readdirSync(ENVI_SKILLS_FOLDER, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
  : [];

describe('Bundled ENVI skills', () => {
  it('has skills', () => {
    expect(FOLDERS.length).toBeGreaterThan(0);
  });

  it.each(FOLDERS)('"%s" follows the agentskills.io specification', (name) => {
    const file = join(ENVI_SKILLS_FOLDER, name, 'SKILL.md');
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

    // metadata values are strings, tags live in metadata
    const frontmatter = YAML.parse(
      /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(raw)?.[1] ?? '',
    );
    expect(typeof frontmatter.metadata.tags).toBe('string');
    expect(frontmatter.tags).toBeUndefined();
  });

  it('loads in the registry, hidden by default and listed by tag', async () => {
    const registry = new MCPSkillRegistry({ hiddenTags: ['ENVI'] });
    registry.loadSkillsFromFolder(ENVI_SKILLS_FOLDER);

    expect(Object.keys(await registry.list())).toEqual([]);
    expect(Object.keys(await registry.list({ tags: ['ENVI'] }))).toHaveLength(
      FOLDERS.length,
    );
    expect(Object.keys(await registry.list({ tags: ['sar'] }))).toHaveLength(
      FOLDERS.filter((name) => name.startsWith('sarscape-')).length,
    );
  });

  it.each(FOLDERS)('"%s" has the right tags', (name) => {
    const parsed = ParseSkillFrontmatter(
      readFileSync(join(ENVI_SKILLS_FOLDER, name, 'SKILL.md'), 'utf-8'),
      '',
    );

    // everything is hidden from the default skill list
    expect(SkillHasTags(parsed.tags, ['ENVI'])).toBe(true);

    // SARscape skills are prefixed and tagged, nothing else is
    expect(SkillHasTags(parsed.tags, ['SAR'])).toBe(
      name.startsWith('sarscape-'),
    );
  });
});
