import type {
  GlobalTokens,
  GlobalTokenSource,
} from '@idl/types/idl-data-types';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

import {
  PartitionGlobalTokens,
  WriteGlobalArtifacts,
} from './write-global-artifacts';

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
      docsLookup: {},
      struct: [],
    },
  };
}

describe('global documentation artifacts', () => {
  let outDir: string;

  beforeEach(() => {
    outDir = mkdtempSync(join(tmpdir(), 'idl-global-artifacts-'));
  });

  afterEach(() => {
    rmSync(outDir, { recursive: true, force: true });
  });

  it('assigns every built-in token once and preserves tokens and module order', () => {
    const global = [
      MakeToken('native', 'internal'),
      MakeToken('deepLearning', 'envi-dl'),
      MakeToken('idlLibrary', 'idl'),
      MakeToken('envi', 'envi'),
      MakeToken('machineLearning', 'envi-ml'),
      MakeToken('featureAssistant', 'envi-fa'),
      MakeToken('sar', 'sar-e'),
      MakeToken('anotherNative', 'internal'),
    ];
    const original = JSON.stringify(global);
    const artifacts = PartitionGlobalTokens(global);
    const combined = artifacts.flatMap((artifact) => artifact.tokens);

    expect(combined).toHaveLength(global.length);
    expect(new Set(combined).size).toBe(global.length);
    expect(combined).toEqual(expect.arrayContaining(global));
    expect(
      Object.fromEntries(
        artifacts.map((artifact) => [
          artifact.module,
          artifact.tokens.map((token) => token.name),
        ]),
      ),
    ).toEqual({
      idl: ['native', 'idlLibrary', 'anotherNative'],
      envi: ['envi'],
      'envi-dl': ['deepLearning'],
      'envi-ml': ['machineLearning'],
      'envi-fa': ['featureAssistant'],
      'sar-e': ['sar'],
    });
    expect(
      artifacts.find((artifact) => artifact.module === 'idl')?.tokens,
    ).toEqual([global[0], global[2], global[7]]);
    expect(JSON.stringify(global)).toBe(original);
  });

  it('writes an explicit inventory and empty modules without an aggregate', () => {
    const global = [MakeToken('native', 'internal'), MakeToken('envi', 'envi')];
    const manifest = WriteGlobalArtifacts(global, outDir);

    expect(readdirSync(outDir)).not.toContain('global.json');
    expect(
      JSON.parse(readFileSync(join(outDir, 'global-manifest.json'), 'utf-8')),
    ).toEqual(manifest);
    expect(manifest.modules.find((module) => module.module === 'idl')).toEqual({
      module: 'idl',
      sources: ['idl', 'internal'],
      file: 'global-idl.json',
      tokenCount: 1,
    });

    const combined: GlobalTokens = [];
    for (const module of manifest.modules) {
      const tokens: GlobalTokens = JSON.parse(
        readFileSync(join(outDir, module.file), 'utf-8'),
      );
      expect(tokens).toHaveLength(module.tokenCount);
      combined.push(...tokens);
    }
    expect(combined).toEqual(global);
    expect(
      JSON.parse(readFileSync(join(outDir, 'global-envi-dl.json'), 'utf-8')),
    ).toEqual([]);

    WriteGlobalArtifacts([], outDir);
    expect(
      JSON.parse(readFileSync(join(outDir, 'global-envi.json'), 'utf-8')),
    ).toEqual([]);
  });

  it('rejects unowned sources before writing any artifacts', () => {
    expect(() =>
      WriteGlobalArtifacts([MakeToken('userCode', 'user')], outDir),
    ).toThrow(
      'Expected exactly one documentation module for token "userCode" with source "user", found 0',
    );
    expect(readdirSync(outDir)).toEqual([]);
  });
});
