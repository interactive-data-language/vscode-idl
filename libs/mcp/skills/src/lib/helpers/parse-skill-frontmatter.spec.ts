import { ParseSkillFrontmatter } from './parse-skill-frontmatter';

describe('ParseSkillFrontmatter', () => {
  it('reads tags from metadata.tags as a comma-separated string', () => {
    expect(
      ParseSkillFrontmatter(
        '---\nname: a\ndescription: d\nmetadata:\n  tags: ENVI, SAR\n---\nbody',
        'a',
      ).tags,
    ).toEqual(['ENVI', 'SAR']);
  });

  it('does not split tags on spaces', () => {
    expect(
      ParseSkillFrontmatter(
        '---\nname: a\ndescription: d\nmetadata:\n  tags: ENVI SAR\n---\nbody',
        'a',
      ).tags,
    ).toEqual(['ENVI SAR']);
  });

  it('still accepts YAML arrays and top-level tags, de-duplicating without regard to case', () => {
    const parsed = ParseSkillFrontmatter(
      '---\nname: a\ndescription: d\nmetadata:\n  tags: [ENVI, sar]\ntags:\n  - envi\n  - SAR\n  - extra\n---\nbody',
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
      allowedTools: [],
      name: 'fallback',
      description: '',
      metadata: {},
      tags: [],
      content: 'body',
    });
  });

  it('reads all fields from the agent skills specification', () => {
    const parsed = ParseSkillFrontmatter(
      [
        '---',
        'name: pdf-processing',
        'description: Extracts PDF text.',
        'license: Apache-2.0',
        'compatibility: Requires python3',
        'metadata:',
        '  author: example-org',
        '  version: 1.0',
        '  nested: {a: 1}',
        '  tags: ENVI',
        'allowed-tools: Bash(git:*)  Read',
        '---',
        'body',
      ].join('\n'),
      'pdf-processing',
    );

    expect(parsed).toEqual({
      name: 'pdf-processing',
      description: 'Extracts PDF text.',
      license: 'Apache-2.0',
      compatibility: 'Requires python3',
      metadata: { author: 'example-org', version: '1' },
      allowedTools: ['Bash(git:*)', 'Read'],
      tags: ['ENVI'],
      content: 'body',
    });
  });

  it('accepts allowed-tools as a YAML array', () => {
    expect(
      ParseSkillFrontmatter(
        '---\nname: a\ndescription: d\nallowed-tools: [Read, Write]\n---\nbody',
        'a',
      ).allowedTools,
    ).toEqual(['Read', 'Write']);
  });
});
