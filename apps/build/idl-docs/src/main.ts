import { IDLDocsExporter } from '@idl/docs/exporter';
import { FindFiles } from '@idl/idl/files';
import { LogManager } from '@idl/logger';
import { IDLIndex } from '@idl/parsing/index';
import { DEFAULT_IDL_EXTENSION_CONFIG } from '@idl/vscode/extension-config';
import { join } from 'path';

/** Folder with the IDL code we document */
const SOURCE_DIR = join(
  process.cwd(),
  'resources',
  'idl',
  'idl-test-framework',
);

/** Folder (inside of the docs) that we export to */
const OUT_DIR = join(process.cwd(), 'docs', 'extension', 'testing');

async function Main() {
  // index without worker threads
  const index = new IDLIndex(
    new LogManager({
      alert: () => {
        // do nothing
      },
    }),
    0,
    false,
  );

  // load global tokens
  index.loadGlobalTokens(DEFAULT_IDL_EXTENSION_CONFIG);

  /** Find the files that we need to index */
  const files = await FindFiles(SOURCE_DIR);

  // index the code
  await index.indexWorkspaceFiles(files, SOURCE_DIR, true);

  // export the docs
  await IDLDocsExporter(
    index,
    SOURCE_DIR,
    OUT_DIR,
    ['**/resources/idl/idl-test-framework/**'],
    // test fixtures for Sol and Luna, not part of the API
    ['**/test/**'],
    false,
    {
      base: '/testing/api',
      sidebarFile: join(
        process.cwd(),
        'docs',
        'extension',
        '.vitepress',
        'sidebars',
        'testing-api.sidebar.json',
      ),
    },
  );
}

Main()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.log(err);
    process.exit(1);
  });
