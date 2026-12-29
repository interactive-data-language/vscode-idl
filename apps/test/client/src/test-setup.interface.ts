import { USER_SKILLS_FOLDER } from '@idl/idl/files';
import { join } from 'path';

/**
 * Name of the skill that tests write to disk or save with the MCP tool
 */
export const USER_TEST_SKILL = 'mcp-test-skill';
export const USER_TEST_SKILL_FOLDER = join(USER_SKILLS_FOLDER, USER_TEST_SKILL);

/**
 * Name of the skill with the ENVI tag that tests save with the MCP tool
 */
export const USER_TEST_ENVI_SKILL = 'mcp-test-envi-skill';
export const USER_TEST_ENVI_SKILL_FOLDER = join(
  USER_SKILLS_FOLDER,
  USER_TEST_ENVI_SKILL,
);

/**
 * Name of the skill with the SAR tag that tests save with the MCP tool
 */
export const USER_TEST_SAR_SKILL = 'mcp-test-sar-skill';
export const USER_TEST_SAR_SKILL_FOLDER = join(
  USER_SKILLS_FOLDER,
  USER_TEST_SAR_SKILL,
);
