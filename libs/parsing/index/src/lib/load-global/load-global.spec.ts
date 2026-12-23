import { GetExtensionPath } from '@idl/idl/files';
import { PopulateReserved } from '@idl/parsing/routines';
import {
  GLOBAL_DOCS_MODULES,
  type GlobalTokens,
  type GlobalTokenSource,
  type IGlobalDocsManifest,
} from '@idl/types/idl-data-types';
import {
  mkdtempSync,
  readFileSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from 'fs';
import { tmpdir } from 'os';
import { basename, join } from 'path';

import { IDL_INDEX_OPTIONS } from '../idl-index.interface';
import { IDL_GLOBAL_TOKENS, LoadGlobal } from './load-global';

jest.mock('@idl/idl/files', () => ({ GetExtensionPath: jest.fn() }));
jest.mock('@idl/parsing/routines', () => ({ PopulateReserved: jest.fn() }));

function MakeToken(name: string, source: GlobalTokenSource): GlobalTokens[0] {
  return {
    name,
    type: 'p',
    pos: [0, 0, 0],
    meta: {
      display: name,
      docs: `Documentation for ${name}`,
      source,
      args: {},
      kws: {},
      docsLookup: { description: `Description for ${name}` },
      struct: [],
    },
  };
}

describe('loading modular global documentation', () => {
  let outDir: string;
  const tokens = [
    MakeToken('native', 'internal'),
    MakeToken('library', 'idl'),
    MakeToken('envi', 'envi'),
    MakeToken('deepLearning', 'envi-dl'),
    MakeToken('machineLearning', 'envi-ml'),
  ];

  function WriteFixture(global: GlobalTokens = tokens): IGlobalDocsManifest {
    const manifest: IGlobalDocsManifest = {
      version: 1,
      modules: GLOBAL_DOCS_MODULES.map((definition) => {
        const moduleTokens = global.filter((token) =>
          definition.sources.some((source) => source === token.meta.source),
        );
        const file = `global-${definition.module}.json`;
        writeFileSync(join(outDir, file), JSON.stringify(moduleTokens));
        return { ...definition, file, tokenCount: moduleTokens.length };
      }),
    };
    WriteManifest(manifest);
    return manifest;
  }

  function WriteManifest(manifest: IGlobalDocsManifest): void {
    writeFileSync(
      join(outDir, 'global-manifest.json'),
      JSON.stringify(manifest),
    );
  }

  beforeEach(() => {
    outDir = mkdtempSync(join(tmpdir(), 'idl-load-global-'));
    jest
      .mocked(GetExtensionPath)
      .mockImplementation((file) => join(outDir, basename(file)));
    IDL_INDEX_OPTIONS.IS_TEST = false;
    IDL_INDEX_OPTIONS.IS_MAIN_THREAD = true;
    WriteFixture([]);
    LoadGlobal();
    jest.mocked(PopulateReserved).mockClear();
    WriteFixture();
  });

  afterEach(() => {
    IDL_INDEX_OPTIONS.IS_TEST = false;
    IDL_INDEX_OPTIONS.IS_MAIN_THREAD = true;
    rmSync(outDir, { recursive: true, force: true });
  });

  it('sorts tokens, accepts empty modules, and ignores unlisted files', () => {
    const manifest = WriteFixture();
    manifest.modules.reverse();
    WriteManifest(manifest);
    writeFileSync(join(outDir, 'global.json'), 'invalid legacy JSON');
    writeFileSync(join(outDir, 'global-stale.json'), 'invalid stale JSON');

    LoadGlobal();

    expect(IDL_GLOBAL_TOKENS.map((token) => token.name)).toEqual([
      'deepLearning',
      'envi',
      'library',
      'machineLearning',
      'native',
    ]);
    expect(PopulateReserved).toHaveBeenCalledWith(IDL_GLOBAL_TOKENS);
    expect(
      IDL_GLOBAL_TOKENS.find((token) => token.name === 'native')?.meta.docs,
    ).toBe('Documentation for native');
  });

  it('skips disabled files and filters the shared IDL file by source', () => {
    unlinkSync(join(outDir, 'global-envi.json'));
    unlinkSync(join(outDir, 'global-envi-ml.json'));
    unlinkSync(join(outDir, 'global-envi-fa.json'));
    unlinkSync(join(outDir, 'global-sar-e.json'));

    LoadGlobal({ internal: true, 'envi-dl': true });

    expect(IDL_GLOBAL_TOKENS.map((token) => token.name)).toEqual([
      'deepLearning',
      'native',
    ]);
    LoadGlobal({ idl: true });
    expect(IDL_GLOBAL_TOKENS.map((token) => token.name)).toEqual(['library']);
    LoadGlobal({});
    expect(IDL_GLOBAL_TOKENS).toEqual([]);
  });

  it('reloads changed modules and preferences outside tests', () => {
    LoadGlobal({ internal: true });
    WriteFixture([MakeToken('updated', 'envi-dl')]);
    LoadGlobal({ 'envi-dl': true });
    expect(IDL_GLOBAL_TOKENS.map((token) => token.name)).toEqual(['updated']);
  });

  it('loads all modules once in tests despite source preferences', () => {
    IDL_INDEX_OPTIONS.IS_TEST = true;
    LoadGlobal({});
    expect(IDL_GLOBAL_TOKENS).toEqual([
      tokens[3],
      tokens[2],
      tokens[1],
      tokens[4],
      tokens[0],
    ]);
    const loaded = IDL_GLOBAL_TOKENS;
    WriteFixture([]);
    LoadGlobal({ internal: true });
    expect(IDL_GLOBAL_TOKENS).toBe(loaded);
    expect(PopulateReserved).toHaveBeenCalledTimes(1);
  });

  it('reduces worker documentation without modifying module files', () => {
    IDL_INDEX_OPTIONS.IS_MAIN_THREAD = false;
    LoadGlobal({ internal: true });
    expect(IDL_GLOBAL_TOKENS[0]).toEqual({
      ...tokens[0],
      meta: { ...tokens[0].meta, docs: '', docsLookup: {} },
    });
    expect(
      JSON.parse(readFileSync(join(outDir, 'global-idl.json'), 'utf-8')),
    ).toEqual(tokens.slice(0, 2));
  });

  it('fails for missing manifests or enabled files without an aggregate fallback', () => {
    writeFileSync(join(outDir, 'global.json'), JSON.stringify(tokens));
    unlinkSync(join(outDir, 'global-manifest.json'));
    expect(() => LoadGlobal()).toThrow('global-manifest.json');
    WriteFixture();
    unlinkSync(join(outDir, 'global-envi-dl.json'));
    expect(() => LoadGlobal({ 'envi-dl': true })).toThrow(
      'global-envi-dl.json',
    );
  });

  it.each(['version', 'duplicate', 'missing', 'sources', 'path'])(
    'rejects an invalid manifest inventory: %s',
    (invalid) => {
      const manifest = WriteFixture();
      switch (invalid) {
        case 'duplicate':
          manifest.modules[1] = manifest.modules[0];
          WriteManifest(manifest);
          break;
        case 'missing':
          manifest.modules.pop();
          WriteManifest(manifest);
          break;
        case 'path':
          manifest.modules[0].file = '..\\global-idl.json';
          WriteManifest(manifest);
          break;
        case 'sources':
          manifest.modules[0].sources = ['envi'];
          WriteManifest(manifest);
          break;
        case 'version':
          writeFileSync(
            join(outDir, 'global-manifest.json'),
            JSON.stringify({ ...manifest, version: 2 }),
          );
          break;
        default:
          throw new Error(`Unexpected fixture "${invalid}".`);
      }
      expect(() => LoadGlobal()).toThrow();
    },
  );

  it.each(['json', 'shape', 'count', 'source'])(
    'rejects invalid module data before publishing new globals: %s',
    (invalid) => {
      LoadGlobal({ internal: true });
      const loaded = IDL_GLOBAL_TOKENS;
      const manifest = WriteFixture();
      switch (invalid) {
        case 'count':
          manifest.modules[0].tokenCount++;
          WriteManifest(manifest);
          break;
        case 'json':
          writeFileSync(join(outDir, 'global-idl.json'), 'invalid JSON');
          break;
        case 'shape':
          writeFileSync(join(outDir, 'global-idl.json'), '{}');
          break;
        case 'source':
          writeFileSync(
            join(outDir, 'global-idl.json'),
            JSON.stringify([tokens[0], tokens[2]]),
          );
          break;
        default:
          throw new Error(`Unexpected fixture "${invalid}".`);
      }
      expect(() => LoadGlobal({ internal: true })).toThrow();
      expect(IDL_GLOBAL_TOKENS).toBe(loaded);
    },
  );
});
