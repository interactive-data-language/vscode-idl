import { FindFiles } from '@idl/idl/files';
import { LogManager } from '@idl/logger';
import { IDLIndex } from '@idl/parsing/index';
import { PRO_CODE_GLOB_PATTERN } from '@idl/shared/extension';
import { DEFAULT_IDL_EXTENSION_CONFIG } from '@idl/vscode/extension-config';
import { join } from 'path';

import { GetDictionaryWords } from './get-dictionary-words';

describe('GetDictionaryWords', () => {
  it('combines built-ins with methods, keywords and properties from IDL source', async () => {
    const index = new IDLIndex(
      new LogManager({ alert: console.error }),
      0,
      false,
    );
    index.loadGlobalTokens(DEFAULT_IDL_EXTENSION_CONFIG);
    const dir = join(
      process.cwd(),
      'resources',
      'idl',
      'idl-test-framework',
      'src',
    );
    const files = await FindFiles(dir, PRO_CODE_GLOB_PATTERN);
    await index.indexWorkspaceFiles(files, dir, true);

    const words = GetDictionaryWords(
      index.globalIndex.globalTokensByTypeByName,
    );
    expect(words).toEqual(
      expect.arrayContaining([
        'bytarr',
        'endelse',
        'endforeach',
        'endrep',
        'endswitch',
        'on_ioerror',
        'enviraster',
        'idltestrunner',
        'generatetestsummary',
        'runtests',
        'no_restart',
        'restart',
        'stoponfailure',
      ]),
    );
    expect(words).toEqual([...new Set(words)].sort());
    expect(words.filter((word) => /[\sA-Z:]|^[\d_]+$/.test(word))).toEqual([]);
  });
});
