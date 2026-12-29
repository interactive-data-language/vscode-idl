import { Sleep } from '@idl/shared/extension';
import { rmSync } from 'fs';

import {
  USER_TEST_ENVI_SKILL_FOLDER,
  USER_TEST_SAR_SKILL_FOLDER,
  USER_TEST_SKILL_FOLDER,
} from './test-setup.interface';

/**
 * Set up tests
 */
export async function TestSetup() {
  // always run tear-down in case we are in a bad state
  await TestTeardown();

  await Sleep(500);
}

/**
 * Tear down tests, removes the skills that tests create in the user folders
 */
export async function TestTeardown() {
  for (const folder of [
    USER_TEST_SKILL_FOLDER,
    USER_TEST_ENVI_SKILL_FOLDER,
    USER_TEST_SAR_SKILL_FOLDER,
  ]) {
    rmSync(folder, { recursive: true, force: true });
  }
}
