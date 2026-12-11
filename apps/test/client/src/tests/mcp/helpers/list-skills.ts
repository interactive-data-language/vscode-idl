import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';

import { CallMCPTool } from './call-mcp-tool';
import { GetTextContent } from './get-text-content';

/**
 * Calls the "list-skills" MCP tool and returns the descriptions by skill name
 */
export async function ListSkills(
  tags?: string[],
): Promise<{ [key: string]: string }> {
  const result = await CallMCPTool(MCP_TOOL_LOOKUP.LIST_SKILLS, { tags });

  if (result.isError) {
    throw new Error('Problem listing skills');
  }

  return JSON.parse(GetTextContent(result.content));
}
