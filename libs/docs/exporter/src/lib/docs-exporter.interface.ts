/**
 * Default base URL for docs
 */
export const DEFAULT_DOCS_BASE = '/api';

/**
 * Base URL for docs. Use `SetDocsBase()` to change where the generated docs
 * are hosted (i.e. `/testing/api`).
 */
export let DOCS_BASE = DEFAULT_DOCS_BASE;

/**
 * Sets the base URL used for all generated links and file paths
 */
export function SetDocsBase(base: string) {
  DOCS_BASE = base.replace(/\/+$/, '');
}

/**
 * Options for exporting docs
 */
export interface IDocsExporterOptions {
  /**
   * Base URL where the generated docs are hosted, relative to the root of the
   * VitePress site. The last segment must be "api" because that is the folder
   * we create in the output directory.
   *
   * @default '/api'
   */
  base?: string;

  /**
   * Where we write the VitePress sidebar JSON file
   *
   * @default join(outDir, '.vitepress', 'sidebars', 'api.sidebar.json')
   */
  sidebarFile?: string;
}
