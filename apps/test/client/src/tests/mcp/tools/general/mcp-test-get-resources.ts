import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';
import expect from 'expect';

import type { RunnerFunction } from '../../../runner.interface';
import { CallMCPTool } from '../../helpers/call-mcp-tool';

/**
 * Extra tests for getting resources
 *
 * Some covered in the "resources-workflow" file next to this
 */
export const RunMCPTestGetResources: RunnerFunction = async (init) => {
  // Call a tool
  const listResources = await CallMCPTool(MCP_TOOL_LOOKUP.GET_RESOURCE, {
    resourceNames: [`I'm blue, da-ba-dee, da-ba-di`],
  });

  // make sure the tool fails as expected
  expect(listResources.isError).toBeTruthy();
};
