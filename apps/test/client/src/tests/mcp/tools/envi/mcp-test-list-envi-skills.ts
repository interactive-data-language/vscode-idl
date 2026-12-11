import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';
import expect from 'expect';

import type { RunnerFunction } from '../../../runner.interface';
import { CallMCPTool } from '../../helpers/call-mcp-tool';
import { GetTextContent } from '../../helpers/get-text-content';
import { ListSkills } from '../../helpers/list-skills';

/**
 * Makes sure the skills that come with ENVI support are tagged, are not in the
 * default list, and can be retrieved by name
 */
export const RunMCPTestListENVISkills: RunnerFunction = async (init) => {
  const enviSkills = Object.keys(await ListSkills(['ENVI']));
  expect(enviSkills.length).toBeGreaterThan(0);

  // none of them are in the default list
  const defaultSkills = Object.keys(await ListSkills());
  for (const name of enviSkills) {
    expect(defaultSkills).not.toContain(name);
  }

  // SAR skills are ENVI skills, so they can't be more than all ENVI skills
  const sarSkills = Object.keys(await ListSkills(['SAR']));
  for (const name of sarSkills) {
    expect(enviSkills).toContain(name);
  }

  // retrieve one by name
  const result = await CallMCPTool(MCP_TOOL_LOOKUP.GET_SKILL, {
    skillName: enviSkills[0],
  });
  expect(result.isError).toBeFalsy();
  expect(GetTextContent(result.content).length).toBeGreaterThan(0);
};
