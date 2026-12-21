import { USER_SKILLS_FOLDER } from '@idl/idl/files';
import type { MCPServer } from '@idl/mcp/server';
import {
  BuildSkillMarkdown,
  type MCPSkillRegistry,
  SKILL_FILE_NAME,
  SKILL_TAGS,
  ValidateSkillName,
} from '@idl/mcp/skills';
import { IDL_TRANSLATION } from '@idl/translation';
import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';
import { mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';
import { z } from 'zod';

/**
 * Maximum description length from the agentskills.io specification
 */
const DESCRIPTION_MAX_LENGTH = 1024;

/**
 * Saves a skill so that it can be re-used in future sessions
 */
export function RegisterMCPTool_SaveSkill(
  server: MCPServer,
  registry: MCPSkillRegistry,
) {
  server.registerTool(
    MCP_TOOL_LOOKUP.SAVE_SKILL,
    {
      title: IDL_TRANSLATION.mcp.tools.displayNames[MCP_TOOL_LOOKUP.SAVE_SKILL],
      description: `Saves a skill so that it can be re-used in future sessions. The name must be unique (case-insensitive). Use the tag "${SKILL_TAGS.ENVI}" for skills that describe how to use ENVI, like how to chain ENVI Tools together to solve a problem, or "${SKILL_TAGS.SAR}" instead if they need SARscape. For ENVI skills, retrieve the skill "save-envi-skill" for complete instructions using the MCP tool "${MCP_TOOL_LOOKUP.GET_SKILL}".`,
      inputSchema: {
        name: z
          .string()
          .describe(
            'Name of the skill, up to 64 characters of lower-case letters, numbers, and single hyphens (i.e. "calculate-ndvi"). Used as the folder name.',
          ),
        description: z
          .string()
          .describe(
            `What the skill does and when to use it, up to ${DESCRIPTION_MAX_LENGTH} characters. This is what appears when listing skills.`,
          ),
        tags: z
          .array(z.string())
          .optional()
          .describe(
            `Optional tags, one per array item. Use ["${SKILL_TAGS.ENVI}"] for ENVI skills and ["${SKILL_TAGS.SAR}"] (without "${SKILL_TAGS.ENVI}") for skills that need SARscape.`,
          ),
        content: z
          .string()
          .describe(
            'The markdown instructions for the skill, without frontmatter. The server creates the frontmatter from the other parameters.',
          ),
      },
    },
    async ({ policy }, { name, description, tags, content }) => {
      if (!policy.skill(name)) {
        return {
          isError: true,
          content: [{ type: 'text', text: 'Skill name is not permitted.' }],
        };
      }
      /** Check for a problem with what we were sent */
      const problem =
        ValidateSkillName(name) ??
        (description.trim() === '' ||
        description.length > DESCRIPTION_MAX_LENGTH
          ? `Descriptions must be between 1 and ${DESCRIPTION_MAX_LENGTH} characters.`
          : undefined) ??
        (content.trimStart().startsWith('---')
          ? 'Content must not include frontmatter, the name, description, and tags are used to create it.'
          : undefined);

      if (problem !== undefined) {
        return {
          isError: true,
          content: [{ type: 'text', text: problem }],
        };
      }

      // check for existing skills
      if (registry.hasSkill(name)) {
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: `A skill named "${name}" already exists. Choose a different name.`,
            },
          ],
        };
      }

      /** Full path for the new skill file */
      const filePath = join(USER_SKILLS_FOLDER, name, SKILL_FILE_NAME);

      // write the skill to disk
      mkdirSync(join(USER_SKILLS_FOLDER, name), { recursive: true });
      writeFileSync(
        filePath,
        BuildSkillMarkdown({
          name,
          description: description.trim(),
          tags,
          content,
        }),
        'utf-8',
      );

      // track the folder and pick up the new skill
      registry.loadSkillsFromFolder(USER_SKILLS_FOLDER);

      return {
        isError: false,
        content: [
          {
            type: 'text',
            text: JSON.stringify({ filePath }),
          },
        ],
      };
    },
  );
}
