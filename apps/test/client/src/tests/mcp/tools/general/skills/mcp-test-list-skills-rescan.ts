import { Sleep } from '@idl/shared/extension';
import expect from 'expect';
import { mkdirSync, rmSync, writeFileSync } from 'fs';
import { join } from 'path';

import {
  USER_TEST_SKILL,
  USER_TEST_SKILL_FOLDER,
} from '../../../../../test-setup.interface';
import type { RunnerFunction } from '../../../../runner.interface';
import { ListSkills } from '../../../helpers/list-skills';

/**
 * Makes sure that skills which are added and removed on disk show up in
 * the skill list without restarting anything
 */
export const RunMCPTestListSkillsRescan: RunnerFunction = async (init) => {
  // make sure we don't know about our skill
  expect(Object.keys(await ListSkills())).not.toContain(USER_TEST_SKILL);

  // write to disk
  mkdirSync(USER_TEST_SKILL_FOLDER, { recursive: true });
  writeFileSync(
    join(USER_TEST_SKILL_FOLDER, 'SKILL.md'),
    `---\nname: ${USER_TEST_SKILL}\ndescription: Skill for the rescan test\n---\n\nTest content`,
  );

  // wait a beat
  await Sleep(500);

  // make sure we know about our skill
  const skills = await ListSkills();
  expect(Object.keys(skills)).toContain(USER_TEST_SKILL);
  expect(skills[USER_TEST_SKILL]).toEqual('Skill for the rescan test');

  // delete
  rmSync(USER_TEST_SKILL_FOLDER, { recursive: true });

  // wait a beat
  await Sleep(500);

  // make sure we forgot about our skill
  expect(Object.keys(await ListSkills())).not.toContain(USER_TEST_SKILL);
};
