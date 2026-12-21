import type { MCPServer } from '@idl/mcp/server';
import type { MCPSkillRegistry } from '@idl/mcp/skills';
import { IDL_TRANSLATION } from '@idl/translation';
import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';
import { z } from 'zod';

/**
 * Get a skill from the server
 */
export function RegisterMCPTool_GetSkill(
  server: MCPServer,
  registry: MCPSkillRegistry,
) {
  server.registerTool(
    MCP_TOOL_LOOKUP.GET_SKILL,
    {
      title: IDL_TRANSLATION.mcp.tools.displayNames[MCP_TOOL_LOOKUP.GET_SKILL],
      description: `Returns the content of a skill based on the name. The name should come from "${MCP_TOOL_LOOKUP.LIST_SKILLS}", which includes skills with the "ENVI" tag when you request them.`,
      inputSchema: {
        skillName: z.string().describe('The name of the skill to fetch'),
      },
    },
    async ({ policy }, { skillName }) => {
      // check for invalid ID
      if (!policy.skill(skillName) || !registry.hasSkill(skillName)) {
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: `Unknown skill name of "${skillName}"`,
            },
          ],
        };
      }

      return {
        isError: false,
        content: [
          {
            type: 'text',
            text: await registry.getSkill(skillName),
          },
        ],
      };
    },
  );
}
