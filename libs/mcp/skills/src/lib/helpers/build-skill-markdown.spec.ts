import { BuildSkillMarkdown } from './build-skill-markdown';
import { ParseSkillFrontmatter } from './parse-skill-frontmatter';

describe('BuildSkillMarkdown', () => {
  it('creates frontmatter that parses back, with tags in metadata', () => {
    const description =
      'ENVI Tool Workflow: it has "quotes", a colon: and is long enough that it would normally fold across multiple lines in YAML output.';

    const markdown = BuildSkillMarkdown({
      name: 'my-skill',
      description,
      tags: ['ENVI', 'SAR'],
      content: '# Steps\n',
    });

    expect(markdown).toContain('metadata:\n  tags: ENVI SAR\n');
    expect(ParseSkillFrontmatter(markdown, 'x')).toEqual({
      name: 'my-skill',
      description,
      tags: ['ENVI', 'SAR'],
      content: '# Steps\n',
    });
  });

  it('leaves out metadata when there are no tags', () => {
    expect(
      BuildSkillMarkdown({ name: 'a', description: 'd', content: 'body' }),
    ).toBe('---\nname: a\ndescription: d\n---\nbody');
  });
});
