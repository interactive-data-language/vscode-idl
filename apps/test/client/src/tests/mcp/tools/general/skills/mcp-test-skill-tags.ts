import { USER_ENVI_SKILLS_FOLDER } from '@idl/idl/files';
import {
  MCP_TOOL_LOOKUP,
  type MCPToolResponse_SaveSkill,
} from '@idl/types/mcp';
import expect from 'expect';
import { rmSync } from 'fs';
import { join } from 'path';

import {
  USER_TEST_ENVI_SKILL,
  USER_TEST_ENVI_SKILL_FOLDER,
} from '../../../../../test-setup.interface';
import type { RunnerFunction } from '../../../../runner.interface';
import { CallMCPTool } from '../../../helpers/call-mcp-tool';
import { GetTextContent } from '../../../helpers/get-text-content';
import { ListSkills } from '../../../helpers/list-skills';

/**
 * Verifies that skills with the "ENVI" tag are hidden from the default list,
 * are found with tags (case-insensitive), and can always be retrieved by name
 */
export const RunMCPTestSkillTags: RunnerFunction = async (init) => {
  const result = await CallMCPTool(MCP_TOOL_LOOKUP.SAVE_SKILL, {
    name: USER_TEST_ENVI_SKILL,
    description: 'ENVI skill from the MCP integration test',
    tags: ['ENVI', 'SAR'],
    content: '## Overview\n\nTest ENVI skill for MCP integration test.',
  });
  expect(result.isError).toBeFalsy();

  // ENVI skills are saved in their own folder
  const parsed = JSON.parse(
    GetTextContent(result.content),
  ) as MCPToolResponse_SaveSkill;
  expect(parsed.filePath).toEqual(
    join(USER_ENVI_SKILLS_FOLDER, USER_TEST_ENVI_SKILL, 'SKILL.md'),
  );
  expect(parsed.filePath).toContain(USER_TEST_ENVI_SKILL_FOLDER);

  // hidden from the default list
  expect(Object.keys(await ListSkills())).not.toContain(USER_TEST_ENVI_SKILL);

  // found when asking for tags, case-insensitive, and for every tag requested
  for (const tags of [['ENVI'], ['envi'], ['sar'], ['Envi', 'SAR']]) {
    expect(Object.keys(await ListSkills(tags))).toContain(USER_TEST_ENVI_SKILL);
  }

  // a tag that the skill doesn't have doesn't match
  expect(Object.keys(await ListSkills(['envi', 'unknown']))).not.toContain(
    USER_TEST_ENVI_SKILL,
  );

  // hidden skills are still retrieved by name
  const retrieved = await CallMCPTool(MCP_TOOL_LOOKUP.GET_SKILL, {
    skillName: USER_TEST_ENVI_SKILL,
  });
  expect(retrieved.isError).toBeFalsy();
  expect(GetTextContent(retrieved.content)).toContain(
    'Test ENVI skill for MCP integration test.',
  );

  // clean up so other tests start fresh
  rmSync(USER_TEST_ENVI_SKILL_FOLDER, { recursive: true, force: true });
};
