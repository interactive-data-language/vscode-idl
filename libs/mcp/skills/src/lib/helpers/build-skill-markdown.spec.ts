import { BuildSkillMarkdown } from './build-skill-markdown';
import { ParseSkillFrontmatter } from './parse-skill-frontmatter';

describe('BuildSkillMarkdown', () => {
  it('creates frontmatter that parses back, with tags as a comma-separated string in metadata', () => {
    const description =
      'ENVI skill: it has "quotes", a colon: and is long enough that it would normally fold across multiple lines in YAML output.';

    const markdown = BuildSkillMarkdown({
      name: 'my-skill',
      description,
      tags: ['ENVI', 'SAR'],
      content: '# Steps\n',
    });

    expect(markdown).toContain('metadata:\n  tags: ENVI, SAR\n');
    expect(ParseSkillFrontmatter(markdown, 'x')).toEqual({
      allowedTools: [],
      name: 'my-skill',
      description,
      metadata: {},
      tags: ['ENVI', 'SAR'],
      content: '# Steps\n',
    });
  });

  it('leaves out metadata when there are no tags', () => {
    expect(
      BuildSkillMarkdown({ name: 'a', description: 'd', content: 'body' }),
    ).toBe('---\nname: a\ndescription: d\n---\nbody');
  });

  it('writes the optional specification fields', () => {
    const options = {
      name: 'a',
      description: 'd',
      license: 'MIT',
      compatibility: 'Requires ENVI',
      metadata: { author: 'me' },
      allowedTools: ['Read', 'Bash(git:*)'],
      tags: ['ENVI'],
      content: 'body',
    };
    const parsed = ParseSkillFrontmatter(BuildSkillMarkdown(options), 'a');

    expect(parsed).toEqual(options);
  });
});
