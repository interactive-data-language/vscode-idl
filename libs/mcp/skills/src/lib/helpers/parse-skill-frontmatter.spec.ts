import { ParseSkillFrontmatter } from './parse-skill-frontmatter';

describe('ParseSkillFrontmatter', () => {
  it('reads tags from metadata.tags as a space or comma separated string', () => {
    expect(
      ParseSkillFrontmatter(
        '---\nname: a\ndescription: d\nmetadata:\n  tags: "ENVI, SAR other"\n---\nbody',
        'a',
      ).tags,
    ).toEqual(['ENVI', 'SAR', 'other']);
  });

  it('accepts YAML lists and top-level tags, de-duplicating without regard to case', () => {
    const parsed = ParseSkillFrontmatter(
      '---\nname: a\ndescription: d\nmetadata:\n  tags: [ENVI, sar]\ntags: envi SAR extra\n---\nbody',
      'a',
    );

    expect(parsed.tags).toEqual(['ENVI', 'sar', 'extra']);
    expect(parsed.content).toBe('body');
  });

  it('ignores values that are not strings', () => {
    const parsed = ParseSkillFrontmatter(
      '---\nname: 12\ndescription: [a]\nmetadata:\n  tags: 7\n---\nbody',
      'fallback',
    );

    expect(parsed).toEqual({
      name: 'fallback',
      description: '',
      tags: [],
      content: 'body',
    });
  });
});
