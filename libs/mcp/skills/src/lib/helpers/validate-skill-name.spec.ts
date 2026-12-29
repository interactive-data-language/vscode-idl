import { ValidateSkillName } from './validate-skill-name';

describe('ValidateSkillName', () => {
  it('accepts names that follow the specification', () => {
    expect(ValidateSkillName('sarscape-change-detection-2')).toBeUndefined();
    expect(ValidateSkillName('a'.repeat(64))).toBeUndefined();
  });

  it.each([
    '',
    'a'.repeat(65),
    'Upper',
    'has space',
    '-leading',
    'trailing-',
    'double--hyphen',
    'under_score',
  ])('rejects "%s"', (name) => {
    expect(ValidateSkillName(name)).toEqual(expect.any(String));
  });
});
