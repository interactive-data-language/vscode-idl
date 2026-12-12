import { ConvertLegacyWorkflowToSkill } from './convert-legacy-workflow-to-skill';
import { ParseSkillFrontmatter } from './parse-skill-frontmatter';
import { SlugifySkillName } from './slugify-skill-name';
import { ValidateSkillName } from './validate-skill-name';

describe('SlugifySkillName', () => {
  it('creates names that follow the specification', () => {
    expect(SlugifySkillName('Spectral Indices & NDVI!')).toBe(
      'spectral-indices-ndvi',
    );
    expect(SlugifySkillName('  --Mixed__Case 2  ')).toBe('mixed-case-2');
  });

  it('limits the length without leaving a trailing hyphen', () => {
    const name = SlugifySkillName(`${'a'.repeat(63)} b`);

    expect(name).toBe('a'.repeat(63));
    expect(ValidateSkillName(name)).toBeUndefined();
  });

  it('returns an empty string when nothing is usable', () => {
    expect(SlugifySkillName('!!! ???')).toBe('');
  });
});

describe('ConvertLegacyWorkflowToSkill', () => {
  it('tags workflows with ENVI and builds a valid skill', () => {
    const converted = ConvertLegacyWorkflowToSkill(
      'Spectral Indices',
      '# Steps\n\n1. Run it',
    );

    expect(converted?.name).toBe('spectral-indices');

    const parsed = ParseSkillFrontmatter(converted!.markdown, 'unused');
    expect(parsed.name).toBe('spectral-indices');
    expect(parsed.description).toBe('ENVI skill: Spectral Indices');
    expect(parsed.tags).toEqual(['ENVI']);
    expect(parsed.content).toBe('# Steps\n\n1. Run it');
  });

  it('tags SARscape workflows with SAR instead of ENVI', () => {
    const converted = ConvertLegacyWorkflowToSkill(
      'sarscape change detection',
      'content',
    );

    const parsed = ParseSkillFrontmatter(converted!.markdown, 'x');
    expect(parsed.tags).toEqual(['SAR']);
    expect(parsed.description).toBe(
      'Requires SARscape. sarscape change detection',
    );
  });

  it('keeps existing frontmatter values without duplicating the block', () => {
    const converted = ConvertLegacyWorkflowToSkill(
      'Existing',
      '---\nname: Existing\ndescription: Does a thing\ntags: [envi, extra]\n---\nbody',
    );

    const parsed = ParseSkillFrontmatter(converted!.markdown, 'x');
    expect(parsed.description).toBe('Does a thing');
    expect(parsed.tags).toEqual(['ENVI', 'extra']);
    expect(parsed.content).toBe('body');
  });

  it('returns undefined when the title cannot be used as a name', () => {
    expect(ConvertLegacyWorkflowToSkill('???', 'content')).toBeUndefined();
  });
});
