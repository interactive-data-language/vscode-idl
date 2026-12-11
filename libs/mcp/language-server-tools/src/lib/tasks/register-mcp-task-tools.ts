import { IDL_LSP_LOG, IDL_MCP_LOG } from '@idl/logger';
import { ANALYTICS_REPOSITORY_REGISTRY } from '@idl/mcp/analytics-repository';
import type { MCPServer } from '@idl/mcp/server';
import {
  RegisterMCPTool_CreateENVIModelerWorkflow,
  RegisterMCPTool_GetENVIToolParameters,
  RegisterMCPTool_ListENVITools,
  RegisterMCPTool_RunENVITool,
} from '@idl/mcp/server-tools';
import type { IRuleBasedFilters } from '@idl/mcp/shared';
import { MCPTaskRegistry } from '@idl/mcp/tasks';
import type { IDLIndex } from '@idl/parsing/index';
import { GLOBAL_TOKEN_TYPES } from '@idl/types/idl-data-types';

/**
 * Module-level reference to the active task registry, set when RegisterMCPTaskTools runs.
 * Used by MergeConfig to propagate whitelist/blacklist changes without restarting the server.
 */
export let MCP_TASK_REGISTRY: MCPTaskRegistry | undefined;

/**
 * Registers MCP Task tools from parsed code on IDL's search path
 */
export async function RegisterMCPTaskTools(
  server: MCPServer,
  index: IDLIndex,
  filters: Partial<IRuleBasedFilters> = {},
) {
  server.logManager.log({
    log: IDL_LSP_LOG,
    type: 'info',
    content: 'Registering MCP user tools',
  });

  /** Create task registry */
  const registry = new MCPTaskRegistry({
    repository: ANALYTICS_REPOSITORY_REGISTRY,
    logger: server.logManager,
    slim: server.slimENVIParameters,
    strict: false,
  });

  // expose registry so config changes can update filters without a server restart
  MCP_TASK_REGISTRY = registry;

  // listen for task changes
  index.onParse.on('envi-task', (parsed) => {
    server.logManager.log({
      log: IDL_MCP_LOG,
      type: 'debug',
      content: `Updating task definition for "${parsed.globals.function.name}"`,
    });

    // register task
    registry.registerTask(parsed.globals.function, parsed.globals.structure);
  });

  // register tools for tasks
  RegisterMCPTool_ListENVITools(server, registry);
  RegisterMCPTool_GetENVIToolParameters(server, registry);
  RegisterMCPTool_RunENVITool(server, registry);
  RegisterMCPTool_CreateENVIModelerWorkflow(server, registry);

  /** Register tasks that we have found */
  registry.registerTasksFromGlobalTokens(
    index.globalIndex.globalTokensByTypeByName[GLOBAL_TOKEN_TYPES.FUNCTION],
    index.globalIndex.globalTokensByTypeByName[GLOBAL_TOKEN_TYPES.STRUCTURE],
  );

  // server.logManager.log({
  //   log: IDL_MCP_LOG,
  //   type: 'info',
  //   content: `Attempting to load user ENVI Tool notes`,
  // });

  // // load notes
  // RegisterENVITaskNotes(registry, server.logManager);

  /**
   * Update filters for task registry
   *
   * Handles case where we have filters before we start all the MCP
   * tools
   */
  MCP_TASK_REGISTRY.filters.updateFilters(filters);

  // emit MCP event that tools have changed
  server.sendToolListChanged();
}
