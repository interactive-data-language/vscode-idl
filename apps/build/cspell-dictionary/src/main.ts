import { FindFiles } from '@idl/idl/files';
import { LogManager } from '@idl/logger';
import { IDLIndex } from '@idl/parsing/index';
import { PRO_CODE_GLOB_PATTERN } from '@idl/shared/extension';
import { DEFAULT_IDL_EXTENSION_CONFIG } from '@idl/vscode/extension-config';
import { mkdir, writeFile } from 'fs/promises';
import { join } from 'path';

import { GetDictionaryWords } from './get-dictionary-words';

const SOURCE_DIR = join(process.cwd(), 'resources', 'idl');
const OUT_DIR = join(process.cwd(), 'dist', 'cspell');
const DICTIONARY = 'idl-for-vscode';

async function Main() {
  const index = new IDLIndex(
    new LogManager({ alert: console.error }),
    0,
    false,
  );
  index.loadGlobalTokens(DEFAULT_IDL_EXTENSION_CONFIG);
  const files = await FindFiles(SOURCE_DIR, PRO_CODE_GLOB_PATTERN);
  await index.indexWorkspaceFiles(files, SOURCE_DIR, true);

  const words = GetDictionaryWords(index.globalIndex.globalTokensByTypeByName);
  const config = {
    version: '0.2',
    dictionaryDefinitions: [{ name: DICTIONARY, path: './dictionary.txt' }],
    languageSettings: [{ languageId: 'idl', dictionaries: [DICTIONARY] }],
  };

  await mkdir(OUT_DIR, { recursive: true });
  await writeFile(join(OUT_DIR, 'dictionary.txt'), `${words.join('\n')}\n`);
  await writeFile(
    join(OUT_DIR, 'cspell-ext.json'),
    `${JSON.stringify(config, undefined, 2)}\n`,
  );
  console.log(
    `Wrote ${words.length} unique IDL dictionary entries to ${OUT_DIR}`,
  );
}

void Main();
