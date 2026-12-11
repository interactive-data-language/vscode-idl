import { ANALYTICS_REPOSITORY_REGISTRY } from '@idl/mcp/analytics-repository';
import type { MCPServer } from '@idl/mcp/server';
import { MCPSkillRegistry, SKILL_TAGS } from '@idl/mcp/skills';
import { IDL_TRANSLATION } from '@idl/translation';
import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';
import { z } from 'zod';

/**
 * Global singleton instance of the skill registry
 *
 * ENVI skills, like ENVI Tool Workflows, are skills with the "ENVI" tag. They
 * are hidden from the default list so they don't crowd out everything else.
 */
export const MCP_SKILL_REGISTRY = new MCPSkillRegistry({
  repository: ANALYTICS_REPOSITORY_REGISTRY,
  hiddenTags: [SKILL_TAGS.ENVI],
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
      description: `Returns a list of available skills. Skills contain specialized instructions, best practices, and workflow guidance. Use this before starting complex tasks with ENVI and IDL to check if relevant guidance exists. Skills tagged "${SKILL_TAGS.ENVI}" (for example, workflows that describe how to chain ENVI Tools together to solve a problem) are not in the default list, request them with tags ["${SKILL_TAGS.ENVI}"] before planning remote sensing workflows. Skills tagged "${SKILL_TAGS.SAR}" require SARscape.`,
      inputSchema: {
        tags: z
          .array(z.string())
          .optional()
          .describe(
            `Only return skills that have all of these tags, case-insensitive. For example ["${SKILL_TAGS.ENVI}"] or ["${SKILL_TAGS.ENVI}", "${SKILL_TAGS.SAR}"]`,
          ),
      },
    },
    async (id, { tags }) => {
      return {
        isError: false,
        content: [
          {
            type: 'text',
            text: JSON.stringify(await registry.list({ tags })),
          },
        ],
      };
    },
  );
}
