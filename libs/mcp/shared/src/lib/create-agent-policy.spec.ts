import { CreateAgentPolicy } from './create-agent-policy';

describe('CreateAgentPolicy', () => {
  it.each([
    ['mcpTool', 'mcpToolWhitelist', 'mcpToolBlackList'],
    ['enviTool', 'enviToolWhitelist', 'enviToolBlacklist'],
    ['skill', 'skillWhitelist', 'skillBlacklist'],
    ['instruction', 'instructionsWhitelist', 'instructionsBlacklist'],
  ] as const)('evaluates %s names independently', (kind, allow, deny) => {
    const settings = {
      [allow]: [' Allowed ', 'Conflict'],
      [deny]: [' conflict '],
    };
    const policy = CreateAgentPolicy(settings);
    settings[allow].length = 0;
    const revised = CreateAgentPolicy(settings);

    expect(policy[kind](' ALLOWED')).toBe(true);
    expect(policy[kind]('CONFLICT ')).toBe(false);
    expect(policy[kind]('other')).toBe(false);
    expect(revised[kind]('other')).toBe(true);
    expect(revised[kind]('Conflict')).toBe(false);
    expect(policy[kind === 'skill' ? 'instruction' : 'skill']('Conflict')).toBe(
      true,
    );
  });
});
