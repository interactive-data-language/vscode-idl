import { mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

import { LoadENVIToolNotes } from './load-envi-tool-notes';

describe('LoadENVIToolNotes', () => {
  const folder = mkdtempSync(join(tmpdir(), 'tool-notes-'));
  afterAll(() => rmSync(folder, { recursive: true, force: true }));

  it('adds the ENVI notes to the registry', () => {
    const file = join(folder, 'notes.json');
    writeFileSync(file, JSON.stringify({ idl: {}, envi: { Tool: ['a'] } }));

    const registry = { addNotesForManyTasks: jest.fn() } as any;

    expect(LoadENVIToolNotes(registry, undefined, file)).toBe(true);
    expect(registry.addNotesForManyTasks).toHaveBeenCalledWith({
      Tool: ['a'],
    });
  });

  it('returns false and logs for missing files and bad JSON', () => {
    const logger = { log: jest.fn() } as any;
    const bad = join(folder, 'bad.json');
    writeFileSync(bad, '{');

    const registry = { addNotesForManyTasks: jest.fn() } as any;

    expect(LoadENVIToolNotes(registry, logger, join(folder, 'no.json'))).toBe(
      false,
    );
    expect(LoadENVIToolNotes(registry, logger, bad)).toBe(false);
    expect(registry.addNotesForManyTasks).not.toHaveBeenCalled();
    expect(logger.log).toHaveBeenCalledTimes(2);
  });

  it('loads the bundled notes', () => {
    const registry = { addNotesForManyTasks: jest.fn() } as any;

    expect(
      LoadENVIToolNotes(
        registry,
        undefined,
        join(
          __dirname,
          '../../../../../../../resources/agents/tool-notes/notes.json',
        ),
      ),
    ).toBe(true);
    expect(
      Object.keys(registry.addNotesForManyTasks.mock.calls[0][0]).length,
    ).toBeGreaterThan(0);
  });
});
