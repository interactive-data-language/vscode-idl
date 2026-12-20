import { USER_SKILLS_FOLDER } from '@idl/idl/files';
import {
  MCP_TOOL_LOOKUP,
  type MCPToolResponse_SaveSkill,
} from '@idl/types/mcp';
import expect from 'expect';
import { readFileSync, rmSync } from 'fs';
import { join } from 'path';

import {
  USER_TEST_ENVI_SKILL,
  USER_TEST_ENVI_SKILL_FOLDER,
  USER_TEST_SAR_SKILL,
  USER_TEST_SAR_SKILL_FOLDER,
} from '../../../../../test-setup.interface';
import type { RunnerFunction } from '../../../../runner.interface';
import { CallMCPTool } from '../../../helpers/call-mcp-tool';
import { GetTextContent } from '../../../helpers/get-text-content';
import { ListSkills } from '../../../helpers/list-skills';

/**
 * Verifies that skills with the "ENVI" and "SAR" tags are hidden from the
 * default list, are found with their own tag (case-insensitive), are never
 * returned together, and can always be retrieved by name
 */
export const RunMCPTestSkillTags: RunnerFunction = async (init) => {
  const enviResult = await CallMCPTool(MCP_TOOL_LOOKUP.SAVE_SKILL, {
    name: USER_TEST_ENVI_SKILL,
    description: 'ENVI skill from the MCP integration test',
    tags: ['ENVI'],
    content: '## Overview\n\nTest ENVI skill for MCP integration test.',
  });
  expect(enviResult.isError).toBeFalsy();

  const sarResult = await CallMCPTool(MCP_TOOL_LOOKUP.SAVE_SKILL, {
    name: USER_TEST_SAR_SKILL,
    description: 'SAR skill from the MCP integration test',
    tags: ['SAR'],
    content: '## Overview\n\nTest SAR skill for MCP integration test.',
  });
  expect(sarResult.isError).toBeFalsy();

  // all skills are saved in the same folder, tags are a comma-separated string
  const parsed = JSON.parse(
    GetTextContent(enviResult.content),
  ) as MCPToolResponse_SaveSkill;
  expect(parsed.filePath).toEqual(
    join(USER_SKILLS_FOLDER, USER_TEST_ENVI_SKILL, 'SKILL.md'),
  );
  expect(parsed.filePath).toContain(USER_TEST_ENVI_SKILL_FOLDER);
  expect(readFileSync(parsed.filePath, 'utf-8')).toContain(
    'metadata:\n  tags: ENVI\n',
  );

  // hidden from the default list
  const defaultSkills = Object.keys(await ListSkills());
  expect(defaultSkills).not.toContain(USER_TEST_ENVI_SKILL);
  expect(defaultSkills).not.toContain(USER_TEST_SAR_SKILL);

  // found when asking for the tag, case-insensitive
  for (const tags of [['ENVI'], ['envi']]) {
    const found = Object.keys(await ListSkills(tags));
    expect(found).toContain(USER_TEST_ENVI_SKILL);
    expect(found).not.toContain(USER_TEST_SAR_SKILL);
  }
  for (const tags of [['SAR'], ['sar']]) {
    const found = Object.keys(await ListSkills(tags));
    expect(found).toContain(USER_TEST_SAR_SKILL);
    expect(found).not.toContain(USER_TEST_ENVI_SKILL);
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
  rmSync(USER_TEST_SAR_SKILL_FOLDER, { recursive: true, force: true });
};
