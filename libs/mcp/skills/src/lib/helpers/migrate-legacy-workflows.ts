import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from 'fs';
import { basename, extname, join } from 'path';

import { SKILL_FILE_NAME } from '../mcp-skill-registry.class';
import { ConvertLegacyWorkflowToSkill } from './convert-legacy-workflow-to-skill';

/**
 * Options for migrating ENVI Tool Workflows to skills
 */
export interface IMigrateLegacyWorkflowsOptions {
  /** Folder with workflows as flat markdown files, where the file name is the title */
  from: string;
  /** Folder that we create skill folders in */
  to: string;
}

/**
 * What happened when we migrated ENVI Tool Workflows
 */
export interface IMigrateLegacyWorkflowsResult {
  /** Workflows that we could not convert or save, with the reason */
  failed: string[];
  /** Names of the skills that we created */
  migrated: string[];
  /** Workflows that we did not convert because a skill already exists */
  skipped: string[];
}

/**
 * Suffix added to the old folder after a clean migration so that we only do it once
 */
export const MIGRATED_FOLDER_SUFFIX = '.migrated';

/**
 * Converts a folder of ENVI Tool Workflows (flat markdown files) into skills
 * with the "ENVI" tag.
 *
 * Never overwrites skills that already exist. If everything is handled, the
 * old folder is renamed so we don't do this again, otherwise it stays put and
 * we try again next time.
 */
export function MigrateLegacyWorkflows(
  options: IMigrateLegacyWorkflowsOptions,
): IMigrateLegacyWorkflowsResult {
  const result: IMigrateLegacyWorkflowsResult = {
    failed: [],
    migrated: [],
    skipped: [],
  };

  if (!existsSync(options.from)) {
    return result;
  }

  for (const file of readdirSync(options.from)) {
    if (extname(file).toLowerCase() !== '.md') {
      continue;
    }

    try {
      /** The old workflow name was the file name */
      const converted = ConvertLegacyWorkflowToSkill(
        basename(file, extname(file)),
        readFileSync(join(options.from, file), 'utf-8'),
      );

      if (converted === undefined) {
        result.failed.push(`${file}: could not create a skill name`);
        continue;
      }

      const folder = join(options.to, converted.name);
      const skillFile = join(folder, SKILL_FILE_NAME);

      // keep skills that already exist, includes ones from a previous attempt
      if (existsSync(skillFile)) {
        result.skipped.push(file);
        continue;
      }

      mkdirSync(folder, { recursive: true });
      writeFileSync(skillFile, converted.markdown, 'utf-8');
      result.migrated.push(converted.name);
    } catch (err) {
      result.failed.push(`${file}: ${(err as Error).message}`);
    }
  }

  // leave the folder alone if we hit problems so that we can try again
  if (result.failed.length === 0) {
    try {
      const archive = options.from + MIGRATED_FOLDER_SUFFIX;
      if (!existsSync(archive)) {
        renameSync(options.from, archive);
      }
    } catch (err) {
      result.failed.push(`rename: ${(err as Error).message}`);
    }
  }

  return result;
}
