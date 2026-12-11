import { USER_ENVI_SKILLS_FOLDER, USER_SKILLS_FOLDER } from '@idl/idl/files';
import { join } from 'path';

/**
 * Name of the skill that tests write to disk or save with the MCP tool
 */
export const USER_TEST_SKILL = 'mcp-test-skill';
export const USER_TEST_SKILL_FOLDER = join(USER_SKILLS_FOLDER, USER_TEST_SKILL);

/**
 * Name of the skill with ENVI and SAR tags that tests save with the MCP tool
 */
export const USER_TEST_ENVI_SKILL = 'mcp-test-envi-skill';
export const USER_TEST_ENVI_SKILL_FOLDER = join(
  USER_ENVI_SKILLS_FOLDER,
  USER_TEST_ENVI_SKILL,
);
