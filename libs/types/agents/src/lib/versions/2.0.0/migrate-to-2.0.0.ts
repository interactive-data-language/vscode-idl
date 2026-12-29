import { AgentServerConfigSchema_1_0_0 } from '../1.0.0/agent-server-config.1.0.0.schema';
import type { ITypedMigrationStep } from '../migrate-agent-server-config.interface';
import { AgentServerConfigSchema_2_0_0 } from './agent-server-config.2.0.0.schema';
import { SlugifyLegacyWorkflowName } from './slugify-legacy-workflow-name';

/**
 * MCP tools that were removed when workflows became skills, and the tool that
 * replaces them in an allow-list
 */
const REMOVED_TOOL_REPLACEMENTS: Record<string, string> = {
  'get-envi-tool-workflow': 'get-skill',
  'list-envi-tool-workflows': 'list-skills',
  'save-envi-tool-workflow': 'save-skill',
};

/**
 * Combines lists without duplicates, case-insensitive, keeping the first casing
 */
function Union(...lists: string[][]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of lists.flat()) {
    const key = item.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(item);
    }
  }
  return result;
}

/**
 * Migration step from 1.0.0 to 2.0.0
 *
 * ENVI Tool Workflows are now skills, so:
 * - `enviToolWorkflowWhitelist` and `enviToolWorkflowBlacklist` are merged into
 *   `skillWhitelist` and `skillBlacklist` (names are converted to skill names)
 * - the MCP tools for workflows are replaced by the skill tools in
 *   `mcpToolWhitelist` and `mcpToolBlackList`
 *
 * A whitelist applies to all skills, so if only the workflow whitelist was
 * set, general skills that are not listed are no longer available.
 */
export const MIGRATE_1_0_0_TO_2_0_0: ITypedMigrationStep<'1.0.0', '2.0.0'> = {
  from: '1.0.0',
  migrate: (from) => {
    // configs are edited by hand, so fill in anything that is missing
    const mcp = AgentServerConfigSchema_1_0_0.shape.agent.shape.mcp.parse(
      from.agent?.mcp ?? {},
    );

    const workflowWhitelist = mcp.enviToolWorkflowWhitelist.map(
      SlugifyLegacyWorkflowName,
    );
    const workflowBlacklist = mcp.enviToolWorkflowBlacklist.map(
      SlugifyLegacyWorkflowName,
    );

    if (workflowWhitelist.length > 0 && mcp.skillWhitelist.length === 0) {
      console.warn(
        '[Config] Only "enviToolWorkflowWhitelist" had values, so "skillWhitelist" now only allows those ENVI skills. Add other skills to "skillWhitelist" to keep them.',
      );
    }

    // allowing the old tools means allowing the new ones
    const toolWhitelist = Union(
      mcp.mcpToolWhitelist.map(
        (name) => REMOVED_TOOL_REPLACEMENTS[name] ?? name,
      ),
    );

    // blocking list/get workflows must not block all skills, so only keep save
    const toolBlacklist = Union(
      mcp.mcpToolBlackList
        .filter(
          (name) =>
            !(name in REMOVED_TOOL_REPLACEMENTS) ||
            name === 'save-envi-tool-workflow',
        )
        .map((name) => REMOVED_TOOL_REPLACEMENTS[name] ?? name),
    );

    // we drop the workflow properties by not copying them over
    const {
      enviToolWorkflowBlacklist: _blacklist,
      enviToolWorkflowWhitelist: _whitelist,
      ...mcpRest
    } = mcp;

    return AgentServerConfigSchema_2_0_0.parse({
      ...from,
      agent: {
        ...from.agent,
        mcp: {
          ...mcpRest,
          mcpToolBlackList: toolBlacklist,
          mcpToolWhitelist: toolWhitelist,
          skillBlacklist: Union(mcp.skillBlacklist, workflowBlacklist),
          skillWhitelist: Union(mcp.skillWhitelist, workflowWhitelist),
        },
      },
      version: '2.0.0',
    });
  },
  schemaTo: AgentServerConfigSchema_2_0_0,
  to: '2.0.0',
};
