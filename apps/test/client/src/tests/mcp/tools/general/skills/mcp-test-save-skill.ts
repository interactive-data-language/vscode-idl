import {
  MCP_TOOL_LOOKUP,
  type MCPToolResponse_SaveSkill,
} from '@idl/types/mcp';
import expect from 'expect';
import { existsSync, readFileSync, rmSync } from 'fs';
import { join } from 'path';

import {
  USER_TEST_SKILL,
  USER_TEST_SKILL_FOLDER,
} from '../../../../../test-setup.interface';
import type { RunnerFunction } from '../../../../runner.interface';
import { CallMCPTool } from '../../../helpers/call-mcp-tool';
import { GetTextContent } from '../../../helpers/get-text-content';
import { ListSkills } from '../../../helpers/list-skills';
import { LogWhenExpectSuccess } from '../../../helpers/test-loggers';

/** Content we save, which we check when retrieving the skill */
const SKILL_CONTENT = '## Overview\n\nTest skill for MCP integration test.';

/**
 * Verifies that we can save a skill via MCP, list it, and retrieve it
 */
export const RunMCPTestSaveSkill: RunnerFunction = async (init) => {
  const result = await CallMCPTool(MCP_TOOL_LOOKUP.SAVE_SKILL, {
    name: USER_TEST_SKILL,
    description: 'Skill from the MCP integration test',
    content: SKILL_CONTENT,
  });

  // sanity logging
  LogWhenExpectSuccess(result);

  // make sure the tool ran without error
  expect(result.isError).toBeFalsy();

  // parse result
  const parsed = JSON.parse(
    GetTextContent(result.content),
  ) as MCPToolResponse_SaveSkill;

  // make sure the file is in the folder for our skill
  expect(parsed.filePath).toEqual(join(USER_TEST_SKILL_FOLDER, 'SKILL.md'));
  expect(existsSync(parsed.filePath as string)).toBeTruthy();

  // make sure it is a skill that follows the spec
  const onDisk = readFileSync(parsed.filePath as string, 'utf-8');
  expect(onDisk).toContain(`name: ${USER_TEST_SKILL}`);
  expect(onDisk).toContain('description: Skill from the MCP integration test');

  // make sure it shows up right away
  expect((await ListSkills())[USER_TEST_SKILL]).toEqual(
    'Skill from the MCP integration test',
  );

  // make sure we can retrieve it
  const retrieved = await CallMCPTool(MCP_TOOL_LOOKUP.GET_SKILL, {
    skillName: USER_TEST_SKILL,
  });
  expect(retrieved.isError).toBeFalsy();
  expect(GetTextContent(retrieved.content)).toContain(SKILL_CONTENT);

  // saving the same name again fails
  const duplicate = await CallMCPTool(MCP_TOOL_LOOKUP.SAVE_SKILL, {
    name: USER_TEST_SKILL.toUpperCase(),
    description: 'Duplicate skill',
    content: 'Duplicate content',
  });
  expect(duplicate.isError).toBeTruthy();

  // clean up so other tests start fresh
  rmSync(USER_TEST_SKILL_FOLDER, { recursive: true, force: true });
};

/**
 * Verifies that saving skills that break the agentskills.io spec returns errors
 */
export const RunMCPTestSaveSkill_InvalidInput: RunnerFunction = async (
  init,
) => {
  // names must be lower-case letters, numbers, and single hyphens
  for (const name of [
    'Not A Skill',
    '-leading',
    'double--hyphen',
    'a'.repeat(65),
  ]) {
    const result = await CallMCPTool(MCP_TOOL_LOOKUP.SAVE_SKILL, {
      name,
      description: 'Bad name',
      content: 'Content',
    });
    expect(result.isError).toBeTruthy();
  }

  // descriptions are required
  expect(
    (
      await CallMCPTool(MCP_TOOL_LOOKUP.SAVE_SKILL, {
        name: USER_TEST_SKILL,
        description: ' ',
        content: 'Content',
      })
    ).isError,
  ).toBeTruthy();

  // we create the frontmatter
  expect(
    (
      await CallMCPTool(MCP_TOOL_LOOKUP.SAVE_SKILL, {
        name: USER_TEST_SKILL,
        description: 'Has frontmatter',
        content: '---\nname: other\n---\n\nContent',
      })
    ).isError,
  ).toBeTruthy();

  // nothing should have been saved
  expect(existsSync(USER_TEST_SKILL_FOLDER)).toBeFalsy();
};
