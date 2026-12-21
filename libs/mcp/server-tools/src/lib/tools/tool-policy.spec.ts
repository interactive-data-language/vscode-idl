import type { MCPServer } from '@idl/mcp/server';
import { CreateAgentPolicy } from '@idl/mcp/shared';
import { MCPSkillRegistry } from '@idl/mcp/skills';
import type { MCPTaskRegistry } from '@idl/mcp/tasks';

import { RegisterMCPTool_CreateENVIModelerWorkflow } from './envi/register-mcp-tool-create-envi-modeler-workflow';
import { RegisterMCPTool_GetENVIToolParameters } from './envi/register-mcp-tool-get-envi-tool-parameters';
import { RegisterMCPTool_RunENVITool } from './envi/register-mcp-tool-run-envi-tool';
import { RegisterMCPTool_GetSkill } from './register-mcp-tool-get-skill';

jest.mock('../register-all-mcp-tools', () => ({ IS_ENVI_INSTALLED: true }));

const { MCPServer: MockServer } = jest.createMockFromModule<{
  MCPServer: new () => MCPServer;
}>('@idl/mcp/server');
const { MCPTaskRegistry: MockTasks } = jest.createMockFromModule<{
  MCPTaskRegistry: new () => MCPTaskRegistry;
}>('@idl/mcp/tasks');

describe('Nested capability checks', () => {
  const policy = CreateAgentPolicy({
    skillBlacklist: ['restricted'],
    enviToolBlacklist: ['restricted'],
  });

  it('does not retrieve a blocked skill', async () => {
    const server = new MockServer();
    const registry = new MCPSkillRegistry();
    const lookup = jest.spyOn(registry, 'hasSkill').mockReturnValue(true);
    const read = jest.spyOn(registry, 'getSkill');
    const register = jest.fn();
    server.registerTool = register;
    RegisterMCPTool_GetSkill(server, registry);
    const handler = register.mock.calls[0][2];
    const result = await handler({ policy }, { skillName: 'Restricted' });
    expect(result.isError).toBe(true);
    expect(lookup).not.toHaveBeenCalled();
    expect(read).not.toHaveBeenCalled();
  });

  it('blocks ENVI lookup, dispatch and model nodes before backend access', async () => {
    const server = new MockServer();
    const registry = new MockTasks();
    const register = jest.fn();
    server.registerTool = register;
    RegisterMCPTool_GetENVIToolParameters(server, registry);
    RegisterMCPTool_RunENVITool(server, registry);
    RegisterMCPTool_CreateENVIModelerWorkflow(server, registry);
    const params = [
      { toolName: 'Restricted' },
      { toolName: 'Restricted', inputParameters: {} },
      { nodes: [{ type: 'task', taskName: 'Restricted' }], edges: [] },
    ];
    for (const [index, args] of params.entries()) {
      const result = await register.mock.calls[index][2]({ policy }, args);
      expect(result.isError).toBe(true);
    }
    expect(registry.hasTask).not.toHaveBeenCalled();
    expect(registry.getTaskDetail).not.toHaveBeenCalled();
    expect(server.sendIDLRequest).not.toHaveBeenCalled();
  });
});
