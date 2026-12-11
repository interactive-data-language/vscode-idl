import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

import {
  MIGRATED_FOLDER_SUFFIX,
  MigrateLegacyWorkflows,
} from './migrate-legacy-workflows';
import { ParseSkillFrontmatter } from './parse-skill-frontmatter';

describe('MigrateLegacyWorkflows', () => {
  let root: string;
  let from: string;
  let to: string;

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'migrate-workflows-'));
    from = join(root, 'envi-tool-workflows');
    to = join(root, 'envi-skills');
    mkdirSync(from);
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it('does nothing when there is no old folder', () => {
    rmSync(from, { recursive: true });

    expect(MigrateLegacyWorkflows({ from, to })).toEqual({
      failed: [],
      migrated: [],
      skipped: [],
    });
    expect(existsSync(to)).toBe(false);
  });

  it('creates tagged skills and archives the old folder', () => {
    writeFileSync(join(from, 'Spectral Indices.md'), 'indices content');
    writeFileSync(join(from, 'sarscape coherence.md'), 'sar content');
    writeFileSync(join(from, 'notes.txt'), 'ignored');

    const result = MigrateLegacyWorkflows({ from, to });

    expect(result.migrated.sort()).toEqual([
      'sarscape-coherence',
      'spectral-indices',
    ]);
    expect(result.failed).toEqual([]);

    const sar = ParseSkillFrontmatter(
      readFileSync(join(to, 'sarscape-coherence', 'SKILL.md'), 'utf-8'),
      'x',
    );
    expect(sar.tags).toEqual(['ENVI', 'SAR']);
    expect(sar.content).toBe('sar content');

    expect(existsSync(from)).toBe(false);
    expect(existsSync(from + MIGRATED_FOLDER_SUFFIX)).toBe(true);
  });

  it('never overwrites skills that already exist', () => {
    mkdirSync(join(to, 'spectral-indices'), { recursive: true });
    writeFileSync(join(to, 'spectral-indices', 'SKILL.md'), 'mine');
    writeFileSync(join(from, 'Spectral Indices.md'), 'old');

    const result = MigrateLegacyWorkflows({ from, to });

    expect(result.skipped).toEqual(['Spectral Indices.md']);
    expect(result.migrated).toEqual([]);
    expect(
      readFileSync(join(to, 'spectral-indices', 'SKILL.md'), 'utf-8'),
    ).toBe('mine');
  });

  it('keeps the old folder so we can try again when something fails', () => {
    writeFileSync(join(from, '!!!.md'), 'unusable name');
    writeFileSync(join(from, 'Good.md'), 'good');

    const result = MigrateLegacyWorkflows({ from, to });

    expect(result.migrated).toEqual(['good']);
    expect(result.failed).toHaveLength(1);
    expect(existsSync(from)).toBe(true);

    // a second run does not redo the work that succeeded
    const again = MigrateLegacyWorkflows({ from, to });
    expect(again.migrated).toEqual([]);
    expect(again.skipped).toEqual(['Good.md']);
  });
});
