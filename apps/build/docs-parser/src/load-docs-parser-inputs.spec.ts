import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

import type { DocsParserConfig } from './docs-parser-config.interface';
import {
  LoadDocsParserInputs,
  ValidateDocsParserConfig,
} from './load-docs-parser-inputs';

describe('configured documentation inputs', () => {
  let repoRoot: string;
  let config: DocsParserConfig;

  function SaveConfig(): void {
    writeFileSync(
      join(repoRoot, 'docs-parser.config.json'),
      JSON.stringify(config),
    );
  }

  function SaveSnapshot(
    module: 'envi-dl' | 'idl',
    overrides: object = {},
  ): void {
    const selection = config.modules[module];
    writeFileSync(
      join(repoRoot, 'tmp', `routines-${module}.json`),
      JSON.stringify({
        version: 1,
        module,
        installation: selection.installation,
        idlDir: config.installations[selection.installation].idlDir,
        catalog: selection.catalog,
        subsystem: selection.subsystem,
        routines: [
          {
            name: `${module}Routine`,
            type: 'p',
            source: module,
            link: `/${selection.subsystem}/Routine.htm`,
          },
        ],
        ...overrides,
      }),
    );
  }

  beforeEach(() => {
    repoRoot = mkdtempSync(join(tmpdir(), 'idl-docs-inputs-'));
    config = {
      installations: {
        latest: { idlDir: join(repoRoot, 'ENVI63', 'IDL93') },
        older: { idlDir: join(repoRoot, 'ENVI62', 'IDL92') },
      },
      modules: {
        idl: {
          installation: 'latest',
          catalog: join('help', 'idl_catalog.xml'),
          subsystem: 'idl',
        },
        'envi-dl': {
          installation: 'older',
          catalog: join('help', 'deeplearning_catalog.xml'),
          subsystem: 'deep_learning',
        },
      },
    };
    for (const installation of Object.values(config.installations)) {
      for (const subsystem of ['idl', 'deep_learning']) {
        mkdirSync(
          join(
            installation.idlDir,
            'help',
            'online_help',
            'Subsystems',
            subsystem,
          ),
          { recursive: true },
        );
      }
      for (const catalog of ['idl_catalog.xml', 'deeplearning_catalog.xml']) {
        writeFileSync(join(installation.idlDir, 'help', catalog), '<CATALOG/>');
      }
    }
    mkdirSync(join(repoRoot, 'tmp'));
    SaveConfig();
    SaveSnapshot('idl');
    SaveSnapshot('envi-dl');
  });

  afterEach(() => {
    rmSync(repoRoot, { recursive: true, force: true });
  });

  it('selects module-specific snapshots and matching HTML installations', () => {
    const inputs = LoadDocsParserInputs(repoRoot);
    expect(inputs.map((input) => input.module)).toEqual(['idl', 'envi-dl']);
    expect(inputs[0].context.idlDir).toBe(config.installations.latest.idlDir);
    expect(inputs[1].context.helpDir).toBe(
      join(
        config.installations.older.idlDir,
        'help',
        'online_help',
        'Subsystems',
      ),
    );
    expect(inputs[1].routines[0].source).toBe('envi-dl');
  });

  it('rejects stale provenance when the selected installation changes', () => {
    SaveSnapshot('envi-dl', {
      installation: 'latest',
      idlDir: config.installations.latest.idlDir,
    });
    expect(() => LoadDocsParserInputs(repoRoot)).toThrow(
      'does not match the configured catalog/installation',
    );
    SaveSnapshot('envi-dl', { catalog: join('help', 'idl_catalog.xml') });
    expect(() => LoadDocsParserInputs(repoRoot)).toThrow(
      'does not match the configured catalog/installation',
    );
  });

  it('requires tmp snapshots instead of falling back to old resource files', () => {
    const snapshotFile = join(repoRoot, 'tmp', 'routines-envi-dl.json');
    const snapshot = readFileSync(snapshotFile, 'utf-8');
    rmSync(snapshotFile);
    mkdirSync(join(repoRoot, 'resources', 'idl', 'routines'), {
      recursive: true,
    });
    writeFileSync(
      join(repoRoot, 'resources', 'idl', 'routines', 'routines-envi-dl.json'),
      snapshot,
    );
    writeFileSync(
      join(repoRoot, 'resources', 'idl', 'routines', 'routines.json'),
      '[]',
    );
    expect(() => LoadDocsParserInputs(repoRoot)).toThrow(snapshotFile);
  });

  it('rejects routines owned by another module and accepts native IDL tokens', () => {
    SaveSnapshot('envi-dl', {
      routines: [
        { name: 'wrong', type: 'p', source: 'envi', link: '/envi/Wrong.htm' },
      ],
    });

    expect(() => LoadDocsParserInputs(repoRoot)).toThrow(
      'outside module "envi-dl"',
    );
    SaveSnapshot('envi-dl');
    SaveSnapshot('idl', {
      routines: [
        { name: null, type: 'sv', source: 'internal', link: '/idl/Null.htm' },
      ],
    });
    expect(LoadDocsParserInputs(repoRoot)[0].routines[0].name).toBe('!NULL');
  });

  it('rejects imported core documentation in a module snapshot', () => {
    SaveSnapshot('envi-dl', {
      routines: [
        {
          name: 'print',
          type: 'p',
          source: 'envi-dl',
          link: '/idl/PRINT.htm',
        },
      ],
    });

    expect(() => LoadDocsParserInputs(repoRoot)).toThrow(
      'outside the configured help subsystem',
    );
  });

  it('fails explicitly when a selected HTML subsystem is missing', () => {
    config.modules['envi-dl'].subsystem = 'missing';
    SaveConfig();
    expect(() => LoadDocsParserInputs(repoRoot)).toThrow(
      'for module "envi-dl"',
    );
  });

  it('rejects unknown modules/installations and catalogs outside their installation', () => {
    expect(() =>
      ValidateDocsParserConfig({
        ...config,
        modules: {
          unknown: { installation: 'latest', catalog: 'catalog.xml' },
        },
      }),
    ).toThrow();
    config.modules.idl.installation = 'missing';
    expect(() => ValidateDocsParserConfig(config)).toThrow(
      'Unknown installation',
    );
    config.modules.idl.installation = 'latest';
    config.modules.idl.catalog = join('..', 'external_catalog.xml');
    expect(() => ValidateDocsParserConfig(config)).toThrow(
      'Catalog must be inside',
    );
  });
});
