import { ANALYTICS_REPOSITORY_REGISTRY } from '@idl/mcp/analytics-repository';
import type { MCPServer } from '@idl/mcp/server';
import { MCPSkillRegistry, SKILL_TAGS } from '@idl/mcp/skills';
import { IDL_TRANSLATION } from '@idl/translation';
import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';
import { z } from 'zod';

/**
 * Global singleton instance of the skill registry
 *
 * ENVI skills (recipes that chain ENVI Tools together) have the "ENVI" tag and skills
 * that need SARscape have the "SAR" tag. Both are left out of the default list so
 * they don't crowd out everything else, and each is only returned when requested
 * ("ENVI" never returns "SAR" skills).
 */
export const MCP_SKILL_REGISTRY = new MCPSkillRegistry({
  repository: ANALYTICS_REPOSITORY_REGISTRY,
  hiddenTags: [SKILL_TAGS.ENVI, SKILL_TAGS.SAR],
});

/**
 * List registered skills
 */
export function RegisterMCPTool_ListSkills(
  server: MCPServer,
  registry: MCPSkillRegistry,
) {
  server.registerTool(
    MCP_TOOL_LOOKUP.LIST_SKILLS,
    {
      title:
        IDL_TRANSLATION.mcp.tools.displayNames[MCP_TOOL_LOOKUP.LIST_SKILLS],
      description: `Returns a list of available skills. Skills contain specialized instructions, best practices, and workflow guidance. Use this before starting complex tasks with ENVI and IDL to check if relevant guidance exists. By default, this returns general skills (like IDL skills) and does NOT include ENVI or SARscape skills. Use the tag "${SKILL_TAGS.ENVI}" to get ENVI skills, like recipes that chain ENVI Tools together to solve a problem, and check them before planning remote sensing workflows. Use the tag "${SKILL_TAGS.SAR}" to get skills that require SARscape, which are NOT returned with "${SKILL_TAGS.ENVI}" so make a separate request when working with SAR data. Tags are case-insensitive.`,
      inputSchema: {
        tags: z
          .array(z.string())
          .optional()
          .describe(
            `Only return skills that have all of these tags, case-insensitive. Omit for general skills. Use ["${SKILL_TAGS.ENVI}"] for ENVI skills or ["${SKILL_TAGS.SAR}"] for SARscape skills, never both in one request.`,
          ),
      },
    },
    async (id, { tags }) => {
      return {
        isError: false,
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              await registry.list({ tags, policy: server.getPolicy() }),
            ),
          },
        ],
      };
    },
  );
}
