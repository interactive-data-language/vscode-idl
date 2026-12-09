import type { GlobalTokens, GlobalTokenSource } from './global-types.interface';

/**
 * Built-in sources owned by a generated documentation module.
 */
export type GlobalDocsSource = Exclude<GlobalTokenSource, 'user'>;

/**
 * Documentation modules emitted by the docs parser.
 */
export type GlobalDocsModule =
  | 'envi-dl'
  | 'envi-fa'
  | 'envi-ml'
  | 'envi'
  | 'idl'
  | 'sar-e';

/**
 * Module identity and the token sources it owns.
 */
export interface IGlobalDocsModuleDefinition {
  /** Documentation module */
  module: GlobalDocsModule;
  /** Sources included in this module */
  sources: readonly GlobalDocsSource[];
}

/**
 * A module's finalized global tokens.
 */
export interface IGlobalDocsArtifact extends IGlobalDocsModuleDefinition {
  /** Filename relative to the manifest */
  file: string;
  /** Tokens in their original relative order */
  tokens: GlobalTokens;
}

/**
 * Inventory of the generated module artifacts.
 */
export interface IGlobalDocsManifest {
  /** Module files belonging to this build */
  modules: ({
    /** Selected catalog path relative to the installation, if configured */
    catalog?: string;
    /** Filename relative to the manifest */
    file: string;
    /** Selected IDL directory, if configured */
    idlDir?: string;
    /** Configured installation alias, if configured */
    installation?: string;
    /** Help subsystem owned by the selected module */
    subsystem?: string;
    /** Number of tokens in the module file */
    tokenCount: number;
  } & IGlobalDocsModuleDefinition)[];
  /** Manifest format version, not a software version */
  version: 1;
}

/**
 * Ownership is distinct from source: native IDL and PRO-based IDL share a file.
 */
export const GLOBAL_DOCS_MODULES = [
  { module: 'idl', sources: ['idl', 'internal'] },
  { module: 'envi', sources: ['envi'] },
  { module: 'envi-dl', sources: ['envi-dl'] },
  { module: 'envi-ml', sources: ['envi-ml'] },
  { module: 'envi-fa', sources: ['envi-fa'] },
  { module: 'sar-e', sources: ['sar-e'] },
] as const satisfies readonly IGlobalDocsModuleDefinition[];
