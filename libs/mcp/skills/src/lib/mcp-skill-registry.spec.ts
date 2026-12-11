import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

import { MCPSkillRegistry } from './mcp-skill-registry.class';

/** Temp folders we need to clean up */
const FOLDERS: string[] = [];

function TempFolder(): string {
  const folder = mkdtempSync(join(tmpdir(), 'skill-registry-'));
  FOLDERS.push(folder);
  return folder;
}

function WriteSkill(
  folder: string,
  name: string,
  description: string,
  tags?: string,
) {
  mkdirSync(join(folder, name), { recursive: true });
  writeFileSync(
    join(folder, name, 'SKILL.md'),
    `---\nname: ${name}\ndescription: ${description}\n${
      tags ? `metadata:\n  tags: "${tags}"\n` : ''
    }---\nbody of ${name}`,
  );
}

describe('MCPSkillRegistry folders and tags', () => {
  afterAll(() => {
    for (const folder of FOLDERS) {
      rmSync(folder, { recursive: true, force: true });
    }
  });

  it('hides tagged skills unless they are requested, without regard to case', async () => {
    const folder = TempFolder();
    WriteSkill(folder, 'general', 'general skill');
    WriteSkill(folder, 'envi-one', 'envi one', 'ENVI');
    WriteSkill(folder, 'sar-one', 'sar one', 'ENVI SAR');

    const registry = new MCPSkillRegistry({ hiddenTags: ['envi'] });
    registry.loadSkillsFromFolder(folder);

    expect(await registry.list()).toEqual({ general: 'general skill' });
    expect(Object.keys(await registry.list({ tags: ['envi'] })).sort()).toEqual(
      ['envi-one', 'sar-one'],
    );
    expect(Object.keys(await registry.list({ tags: ['Sar'] }))).toEqual([
      'sar-one',
    ]);
    expect(
      Object.keys(await registry.list({ includeHidden: true })),
    ).toHaveLength(3);

    // hidden skills can still be retrieved by name
    expect(registry.hasSkill('SAR-one')).toBe(true);
    expect(await registry.getSkill('sar-one')).toBe('body of sar-one');
  });

  it('returns tags with the details', async () => {
    const folder = TempFolder();
    WriteSkill(folder, 'sar-one', 'sar one', 'ENVI SAR');

    const registry = new MCPSkillRegistry();
    registry.loadSkillsFromFolder(folder);

    expect(await registry.listDetails()).toEqual([
      { name: 'sar-one', description: 'sar one', tags: ['ENVI', 'SAR'] },
    ]);
  });

  it('applies whitelist and blacklist to all skills', async () => {
    const folder = TempFolder();
    WriteSkill(folder, 'a', 'a');
    WriteSkill(folder, 'b', 'b', 'ENVI');

    const registry = new MCPSkillRegistry({ filters: { blacklist: ['A'] } });
    registry.loadSkillsFromFolder(folder);

    expect(Object.keys(await registry.list({ includeHidden: true }))).toEqual([
      'b',
    ]);
    expect(
      Object.keys(
        await registry.list({ includeHidden: true, ignoreFilters: true }),
      ),
    ).toEqual(['a', 'b']);
  });

  it('scans folders again to pick up added and removed skills', async () => {
    const folder = TempFolder();
    WriteSkill(folder, 'first', 'first');

    const registry = new MCPSkillRegistry();
    registry.loadSkillsFromFolder(folder);
    expect(Object.keys(await registry.list())).toEqual(['first']);

    // added on disk, found when we ask for it
    WriteSkill(folder, 'second', 'second');
    expect(registry.hasSkill('second')).toBe(true);

    // removed on disk, gone the next time we list
    rmSync(join(folder, 'first'), { recursive: true });
    expect(registry.hasSkill('first')).toBe(false);
    expect(Object.keys(await registry.list())).toEqual(['second']);
  });

  it('tracks folders that do not exist yet', async () => {
    const folder = join(TempFolder(), 'later');

    const registry = new MCPSkillRegistry();
    registry.loadSkillsFromFolder(folder);
    expect(await registry.list()).toEqual({});

    WriteSkill(folder, 'created', 'created');
    expect(Object.keys(await registry.list())).toEqual(['created']);
  });

  it('keeps skills from earlier folders unless replace is set', async () => {
    const first = TempFolder();
    const second = TempFolder();
    const third = TempFolder();
    WriteSkill(first, 'shared', 'first');
    WriteSkill(second, 'shared', 'second');
    WriteSkill(third, 'shared', 'third');

    const registry = new MCPSkillRegistry();
    registry.loadSkillsFromFolder(first);
    registry.loadSkillsFromFolder(second);
    expect(await registry.list()).toEqual({ shared: 'first' });

    registry.loadSkillsFromFolder(third, true);
    expect(await registry.list()).toEqual({ shared: 'third' });
  });

  it('keeps skills that were added directly when scanning folders', async () => {
    const folder = TempFolder();
    WriteSkill(folder, 'on-disk', 'on disk');

    const registry = new MCPSkillRegistry();
    registry.addSkill({
      name: 'in-memory',
      description: 'memory',
      tags: ['ENVI'],
      location: { type: 'memory', meta: { content: 'content' } },
    });
    registry.loadSkillsFromFolder(folder);

    expect(Object.keys(await registry.list({ includeHidden: true }))).toEqual([
      'in-memory',
      'on-disk',
    ]);
  });

  it('reads tags for repository skills', async () => {
    const registry = new MCPSkillRegistry({
      hiddenTags: ['ENVI'],
      repository: {
        getAgentSkillPackages: jest.fn().mockResolvedValue([
          {
            package: {
              name: 'pkg',
              version: '1.0.0',
              metadata: {
                agent_skills: {
                  'repo-skill':
                    '---\nname: repo-skill\ndescription: from repo\nmetadata:\n  tags: ENVI\n---\ncontent',
                },
              },
            },
            server: { url: 'http://localhost' },
          },
        ]),
      } as any,
    });

    expect(await registry.list()).toEqual({});
    expect(await registry.list({ tags: ['envi'] })).toEqual({
      'repo-skill': 'from repo',
    });
  });
});
