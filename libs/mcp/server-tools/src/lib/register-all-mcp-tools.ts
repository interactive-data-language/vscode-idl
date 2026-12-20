import {
  GetExtensionPath,
  USER_ENVI_WORKFLOWS_FOLDER,
  USER_SKILLS_FOLDER,
} from '@idl/idl/files';
import { IDL_MCP_LOG } from '@idl/logger';
import { MCPServer } from '@idl/mcp/server';
import { MigrateLegacyWorkflows } from '@idl/mcp/skills';

import { RegisterMCPTool_OpenDatasetsInENVI } from './tools/envi/register-mcp-tool-open-datasets-in-envi';
import { RegisterMCPTool_QueryDatasetWithENVI } from './tools/envi/register-mcp-tool-query-dataset-with-envi';
import { RegisterMCPTool_TakeENVIScreenshot } from './tools/envi/register-mcp-tool-take-envi-screenshot';
import { RegisterMCPTool_ControlIDLDebugger } from './tools/idl/register-mcp-tool-control-idl-debugger';
import { RegisterMCPTool_CreateIDLNotebook } from './tools/idl/register-mcp-tool-create-idl-notebook';
import { RegisterMCPTool_GetIDLState } from './tools/idl/register-mcp-tool-get-idl-state';
import { RegisterMCPTool_QueryIDLSession } from './tools/idl/register-mcp-tool-query-idl-session';
import { RegisterMCPTool_RunIDLCode } from './tools/idl/register-mcp-tool-run-idl-code';
import { RegisterMCPTool_RunIDLFile } from './tools/idl/register-mcp-tool-run-idl-file';
import { RegisterMCPTool_ControlIDLAndENVISession } from './tools/register-mcp-tool-control-idl-and-envi-session';
import { RegisterMCPTool_CreateFolder } from './tools/register-mcp-tool-create-folder';
import { RegisterMCPTool_GetResource } from './tools/register-mcp-tool-get-resource';
import { RegisterMCPTool_GetSkill } from './tools/register-mcp-tool-get-skill';
import { RegisterMCPTool_ListAllResources } from './tools/register-mcp-tool-list-all-resources';
import {
  MCP_SKILL_REGISTRY,
  RegisterMCPTool_ListSkills,
} from './tools/register-mcp-tool-list-skills';
import { RegisterMCPTool_SaveSkill } from './tools/register-mcp-tool-save-skill';
import { RegisterMCPTool_SearchForFiles } from './tools/register-mcp-tool-search-for-files';
import { RegisterMCPTool_SearchResources } from './tools/register-mcp-tool-search-resources';

/**
 * Track if we registered our tools or not
 */
let REGISTERED = false;

/**
 * Flag indicating if ENVI is installed
 */
export let IS_ENVI_INSTALLED = false;

/**
 * Helper that adds all tools to the MCP server.
 *
 * Uses the MCPServer singleton — must be called after MCPServer.start().
 */
export function RegisterAllMCPTools(isEnviInstalled: boolean) {
  if (!MCPServer.isStarted) {
    return;
  }
  if (REGISTERED) {
    return;
  }

  // update flag for ENVI being installed
  IS_ENVI_INSTALLED = isEnviInstalled;

  /** Get the singleton server instance */
  const server = MCPServer.instance;

  /**
   * Register generic tools
   */
  RegisterMCPTool_CreateFolder(server);
  RegisterMCPTool_GetResource(server);
  RegisterMCPTool_ListAllResources(server);
  RegisterMCPTool_SearchForFiles(server);
  RegisterMCPTool_SearchResources(server);

  /**
   * Register IDL tools
   */
  RegisterMCPTool_CreateIDLNotebook(server);
  RegisterMCPTool_RunIDLCode(server);
  RegisterMCPTool_RunIDLFile(server);
  RegisterMCPTool_GetIDLState(server);
  RegisterMCPTool_ControlIDLDebugger(server);
  RegisterMCPTool_QueryIDLSession(server);

  /**
   * Register ENVI and IDL shared tools
   */
  RegisterMCPTool_ControlIDLAndENVISession(server);

  /**
   * ENVI tools
   *
   * The tools that use tasks are registered after the language server has started up
   */
  RegisterMCPTool_OpenDatasetsInENVI(server);
  RegisterMCPTool_QueryDatasetWithENVI(server);
  RegisterMCPTool_TakeENVIScreenshot(server);

  /**
   * Skill tools
   *
   * Skills are registered in order of priority: the first skill with a name
   * wins, so user skills override ours. The folder for the agent server config
   * is loaded after us and replaces skills with the same name.
   */
  MCP_SKILL_REGISTRY.setLogger(server.logManager);
  try {
    // ENVI Tool Workflows used to be markdown files that we now treat as skills
    const migration = MigrateLegacyWorkflows({
      from: USER_ENVI_WORKFLOWS_FOLDER,
      to: USER_SKILLS_FOLDER,
    });
    if (migration.migrated.length > 0 || migration.failed.length > 0) {
      server.logManager.log({
        log: IDL_MCP_LOG,
        type: migration.failed.length > 0 ? 'error' : 'info',
        content: [
          `Migrated ${migration.migrated.length} ENVI Tool Workflows to skills in "${USER_SKILLS_FOLDER}"`,
          ...(migration.failed.length > 0
            ? [`Problems migrating workflows`, migration.failed]
            : []),
        ],
      });
    }

    MCP_SKILL_REGISTRY.loadSkillsFromFolder(USER_SKILLS_FOLDER);

    MCP_SKILL_REGISTRY.loadSkillsFromFolder(
      GetExtensionPath('resources/agents/skills/core'),
    );
    MCP_SKILL_REGISTRY.loadSkillsFromFolder(
      GetExtensionPath('resources/agents/skills/idl'),
    );

    // skills tagged ENVI and SAR are only useful when ENVI is installed
    if (isEnviInstalled) {
      MCP_SKILL_REGISTRY.loadSkillsFromFolder(
        GetExtensionPath('resources/agents/skills/envi'),
      );
      MCP_SKILL_REGISTRY.loadSkillsFromFolder(
        GetExtensionPath('resources/agents/skills/sar'),
      );
    }
  } catch (err) {
    server.logManager.log({
      log: IDL_MCP_LOG,
      type: 'error',
      content: [`Problem loading skills`, err],
    });
  }
  RegisterMCPTool_GetSkill(server, MCP_SKILL_REGISTRY);
  RegisterMCPTool_ListSkills(server, MCP_SKILL_REGISTRY);
  RegisterMCPTool_SaveSkill(server, MCP_SKILL_REGISTRY);

  // update flag that we registered our tools (duplicated throw errors)
  REGISTERED = true;

  // return the server instance
  return server;
}
