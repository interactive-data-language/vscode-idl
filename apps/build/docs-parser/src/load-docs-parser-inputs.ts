import { GLOBAL_DOCS_MODULES } from '@idl/types/idl-data-types';
import { existsSync, readFileSync, statSync } from 'fs';
import { isAbsolute, join, relative, resolve, sep } from 'path';

import {
  DOCS_PARSER_CONFIG_SCHEMA,
  type DocsParserConfig,
  type IDocsParserInput,
  ROUTINE_SNAPSHOT_SCHEMA,
} from './docs-parser-config.interface';

function SamePath(first: string, second: string): boolean {
  const a = resolve(first);
  const b = resolve(second);
  return process.platform === 'win32'
    ? a.toLowerCase() === b.toLowerCase()
    : a === b;
}

/**
 * Validates module selections before any routine snapshots are loaded.
 */
export function ValidateDocsParserConfig(value: unknown): DocsParserConfig {
  const config = DOCS_PARSER_CONFIG_SCHEMA.parse(value);
  if (Object.keys(config.modules).length === 0) {
    throw new Error('Configure at least one documentation module.');
  }

  for (const [module, selection] of Object.entries(config.modules)) {
    const installation = config.installations[selection.installation];
    if (installation === undefined) {
      throw new Error(
        `Unknown installation "${selection.installation}" for module "${module}".`,
      );
    }
    if (!isAbsolute(installation.idlDir)) {
      throw new Error(`IDL directory must be absolute for module "${module}".`);
    }
    const catalogPath = resolve(installation.idlDir, selection.catalog);
    const within = relative(installation.idlDir, catalogPath);
    if (
      isAbsolute(selection.catalog) ||
      within === '..' ||
      within.startsWith(`..${sep}`) ||
      isAbsolute(within)
    ) {
      throw new Error(
        `Catalog must be inside IDL's directory for module "${module}".`,
      );
    }
  }

  return config;
}

/**
 * Loads selected snapshots, rejecting missing inputs and mismatched provenance.
 */
export function LoadDocsParserInputs(repoRoot: string): IDocsParserInput[] {
  const configFile = join(repoRoot, 'docs-parser.config.json');
  const config = ValidateDocsParserConfig(
    JSON.parse(readFileSync(configFile, 'utf-8')),
  );
  const inputs: IDocsParserInput[] = [];

  for (const definition of GLOBAL_DOCS_MODULES) {
    const selection = config.modules[definition.module];
    if (selection === undefined) {
      continue;
    }
    const idlDir = resolve(config.installations[selection.installation].idlDir);
    const catalog = resolve(idlDir, selection.catalog);
    const onlineHelpDir = join(idlDir, 'help', 'online_help');
    const helpDir = join(onlineHelpDir, 'Subsystems');
    const subsystemDir = join(helpDir, selection.subsystem);

    if (
      !existsSync(catalog) ||
      !statSync(catalog).isFile() ||
      !existsSync(subsystemDir) ||
      !statSync(subsystemDir).isDirectory()
    ) {
      throw new Error(
        `Missing catalog "${catalog}" or HTML subsystem "${subsystemDir}" for module "${definition.module}".`,
      );
    }

    const snapshotFile = join(
      repoRoot,
      'tmp',
      `routines-${definition.module}.json`,
    );
    let snapshotText: string;
    try {
      snapshotText = readFileSync(snapshotFile, 'utf-8');
    } catch (err) {
      throw new Error(
        `Cannot read "${snapshotFile}". Run tools/idl/catalog_to_json.pro in "${idlDir}" to refresh this module's snapshot. ${err instanceof Error ? err.message : String(err)}`,
      );
    }
    const snapshot = ROUTINE_SNAPSHOT_SCHEMA.parse(JSON.parse(snapshotText));
    if (
      snapshot.module !== definition.module ||
      snapshot.installation !== selection.installation ||
      snapshot.subsystem !== selection.subsystem ||
      !SamePath(snapshot.idlDir, idlDir) ||
      !SamePath(resolve(snapshot.idlDir, snapshot.catalog), catalog)
    ) {
      throw new Error(
        `Snapshot "${snapshotFile}" does not match the configured catalog/installation. Re-run tools/idl/catalog_to_json.pro in "${idlDir}".`,
      );
    }
    for (const routine of snapshot.routines) {
      if (!definition.sources.some((source) => source === routine.source)) {
        throw new Error(
          `Routine "${routine.name}" in "${snapshotFile}" has source "${routine.source}" outside module "${definition.module}".`,
        );
      }
      if (!routine.link.startsWith(`/${selection.subsystem}/`)) {
        throw new Error(
          `Routine "${routine.name}" in "${snapshotFile}" is outside the configured help subsystem "${selection.subsystem}".`,
        );
      }
    }

    inputs.push({
      ...selection,
      module: definition.module,
      context: {
        idlDir,
        helpDir,
        onlineHelpDir,
        source: definition.sources[0],
      },
      routines: snapshot.routines,
    });
  }

  return inputs;
}
