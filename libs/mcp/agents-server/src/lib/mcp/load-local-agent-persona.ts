import { GetExtensionPath, type IFolderRecursion } from '@idl/idl/files';
import { IDL_LSP_LOG } from '@idl/logger';
import { MCP_SKILL_REGISTRY } from '@idl/mcp/server-tools';
import { MigrateLegacyWorkflows } from '@idl/mcp/skills';
import { existsSync } from 'fs';
import { join } from 'path';

import {
  LOG_MANAGER,
  MCP_INSTRUCTION_REGISTRY,
} from './create-standalone-mcp-server';

/**
 * Checks for local agent persona that we need to load
 */
export async function LoadLocalAgentPersona(idlSearchPath: IFolderRecursion) {
  /**
   * Check for configuration packaged with our app
   *
   * This allows us to include extensions, custom_code, and skills
   * without having to install in other locations
   *
   * Premise of this is a simpler setup/use without manipulating file systems
   */
  try {
    /**
     * Check for local config at root of extension directory
     */
    const configDir = GetExtensionPath('config');

    // log that we found it if we make it here
    LOG_MANAGER.log({
      log: IDL_LSP_LOG,
      type: 'info',
      content: `Found local config folder, checking for content to load`,
    });

    /**
     * See if we have custom code
     */
    const customCode = join(configDir, 'custom_code');
    if (existsSync(customCode)) {
      LOG_MANAGER.log({
        log: IDL_LSP_LOG,
        type: 'info',
        content: `Registering config/custom_code`,
      });
      process.env['ENVI_CUSTOM_CODE'] = customCode;
      idlSearchPath[customCode] = true;
    }

    /**
     * See if we have extensions
     */
    const extensions = join(configDir, 'extensions');
    if (existsSync(extensions)) {
      LOG_MANAGER.log({
        log: IDL_LSP_LOG,
        type: 'info',
        content: `Registering config/extensions`,
      });
      process.env['ENVI_EXTENSIONS'] = extensions;
      idlSearchPath[extensions] = true;
    }

    /**
     * See if we have ENVI skills, like workflows that chain ENVI Tools together
     */
    const enviSkills = join(configDir, 'envi-skills');
    if (existsSync(enviSkills)) {
      LOG_MANAGER.log({
        log: IDL_LSP_LOG,
        type: 'info',
        content: `Registering config/envi-skills`,
      });
      // load and overwrite any that we already have
      MCP_SKILL_REGISTRY.loadSkillsFromFolder(enviSkills, true);
    }

    /**
     * ENVI Tool Workflows are skills now, convert old ones so they keep working
     */
    const legacyWorkflows = join(configDir, 'envi-tool-workflows');
    if (existsSync(legacyWorkflows)) {
      LOG_MANAGER.log({
        log: IDL_LSP_LOG,
        type: 'warn',
        content: `Found config/envi-tool-workflows which is replaced by skills in config/envi-skills, converting`,
      });
      const migration = MigrateLegacyWorkflows({
        from: legacyWorkflows,
        to: enviSkills,
      });
      if (migration.failed.length > 0) {
        LOG_MANAGER.log({
          log: IDL_LSP_LOG,
          type: 'error',
          content: [
            `Problems converting config/envi-tool-workflows`,
            migration.failed,
          ],
        });
      }
      MCP_SKILL_REGISTRY.loadSkillsFromFolder(enviSkills, true);
    }

    /**
     * See if we have skills
     */
    const skills = join(configDir, 'skills');
    if (existsSync(skills)) {
      LOG_MANAGER.log({
        log: IDL_LSP_LOG,
        type: 'info',
        content: `Registering config/skills`,
      });
      MCP_SKILL_REGISTRY.loadSkillsFromFolder(skills, true);
    }

    /**
     * See if we have instructions
     */
    const instructions = join(configDir, 'instructions');
    if (existsSync(instructions)) {
      LOG_MANAGER.log({
        log: IDL_LSP_LOG,
        type: 'info',
        content: `Registering config/instructions`,
      });
      // load and overwrite any that we already have
      MCP_INSTRUCTION_REGISTRY.loadInstructionsFromFolder(instructions, true);
    }
  } catch (err) {
    // expected when there is no config folder, so log it as informational
    if (
      err instanceof Error &&
      err.message.includes('Unable to locate file or folder: "config"')
    ) {
      LOG_MANAGER.log({
        log: IDL_LSP_LOG,
        type: 'info',
        content: `Did not find local config folder`,
      });
      return;
    }

    // anything else is an unexpected problem
    LOG_MANAGER.log({
      log: IDL_LSP_LOG,
      type: 'error',
      content: [`Error while loading local config folder`, err],
    });
  }
}
