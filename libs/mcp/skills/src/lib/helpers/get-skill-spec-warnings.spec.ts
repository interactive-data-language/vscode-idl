import { GetSkillSpecWarnings } from './get-skill-spec-warnings';

describe('GetSkillSpecWarnings', () => {
  it('has no warnings for a skill that follows the specification', () => {
    expect(
      GetSkillSpecWarnings(
        [
          '---',
          'name: my-skill',
          'description: Does things.',
          'license: MIT',
          'compatibility: Requires ENVI',
          'metadata:',
          '  author: me',
          '  tags: ENVI, SAR',
          'allowed-tools: Read Write',
          '---',
          'body',
        ].join('\n'),
        'my-skill',
      ),
    ).toEqual([]);
  });

  it('warns about missing or invalid frontmatter', () => {
    expect(GetSkillSpecWarnings('body')).toHaveLength(1);
    expect(GetSkillSpecWarnings('---\nname: [a\n---\nbody')[0]).toContain(
      'not valid YAML',
    );
    expect(GetSkillSpecWarnings('---\n- a\n---\nbody')).toEqual([
      'Frontmatter must be a YAML map of fields',
    ]);
  });

  it('warns about names and descriptions', () => {
    const warnings = GetSkillSpecWarnings(
      `---\nname: Bad_Name\ndescription: ${'a'.repeat(1025)}\n---\nbody`,
      'other',
    );

    expect(warnings).toHaveLength(3);
    expect(warnings[0]).toContain('Invalid "name"');
    expect(warnings[1]).toContain('must match the name of the skill folder');
    expect(warnings[2]).toContain('"description" is 1025 characters');
    expect(GetSkillSpecWarnings('---\nfoo: 1\n---\n')).toContain(
      '"name" is required and must be a string',
    );
  });

  it('warns about optional fields and unknown fields', () => {
    const warnings = GetSkillSpecWarnings(
      [
        '---',
        'name: a',
        'description: d',
        'license: 1',
        `compatibility: ${'a'.repeat(501)}`,
        'metadata:',
        '  version: 1',
        '  tags: [ENVI]',
        'allowed-tools: [Read]',
        'tags: [ENVI]',
        'extra: true',
        '---',
        '',
      ].join('\n'),
    );

    expect(warnings).toEqual([
      '"license" must be a string',
      '"compatibility" is 501 characters, the maximum is 500',
      '"metadata.version" must be a string',
      '"metadata.tags" must be a comma-separated string (i.e. "ENVI, SAR"), not an array',
      '"allowed-tools" must be a space-separated string',
      '"tags" should be in "metadata" as "metadata.tags"',
      'Unknown field "extra", use "metadata" for custom values',
    ]);
  });
});
