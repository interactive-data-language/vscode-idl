import { CreateAgentPolicy } from '@idl/mcp/shared';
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
  tags?: string[],
) {
  mkdirSync(join(folder, name), { recursive: true });
  writeFileSync(
    join(folder, name, 'SKILL.md'),
    `---\nname: ${name}\ndescription: ${description}\n${
      tags ? `metadata:\n  tags: ${tags.join(', ')}\n` : ''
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
    WriteSkill(folder, 'envi-one', 'envi one', ['ENVI']);
    WriteSkill(folder, 'sar-one', 'sar one', ['SAR']);

    const registry = new MCPSkillRegistry({ hiddenTags: ['envi', 'sar'] });
    registry.loadSkillsFromFolder(folder);

    // ENVI and SAR are separate and never come back by default
    expect(await registry.list()).toEqual({ general: 'general skill' });
    expect(Object.keys(await registry.list({ tags: ['envi'] }))).toEqual([
      'envi-one',
    ]);
    expect(Object.keys(await registry.list({ tags: ['Sar'] }))).toEqual([
      'sar-one',
    ]);
    expect(
      Object.keys(await registry.list({ includeHidden: true })),
    ).toHaveLength(3);

    // skills with both tags need both to be requested
    WriteSkill(folder, 'both', 'both', ['ENVI', 'SAR']);
    expect(Object.keys(await registry.list({ tags: ['envi'] }))).toEqual([
      'envi-one',
    ]);
    expect(Object.keys(await registry.list({ tags: ['envi', 'sar'] }))).toEqual(
      ['both'],
    );

    // hidden skills can still be retrieved by name
    expect(registry.hasSkill('SAR-one')).toBe(true);
    expect(await registry.getSkill('sar-one')).toContain('body of sar-one');
  });

  it('returns tags with the details', async () => {
    const folder = TempFolder();
    WriteSkill(folder, 'sar-one', 'sar one', ['ENVI', 'SAR']);

    const registry = new MCPSkillRegistry();
    registry.loadSkillsFromFolder(folder);

    expect(await registry.listDetails()).toEqual([
      { name: 'sar-one', description: 'sar one', tags: ['ENVI', 'SAR'] },
    ]);
  });

  it('applies whitelist and blacklist to all skills', async () => {
    const folder = TempFolder();
    WriteSkill(folder, 'a', 'a');
    WriteSkill(folder, 'b', 'b', ['ENVI']);

    const registry = new MCPSkillRegistry();
    registry.loadSkillsFromFolder(folder);

    const [first, second, inventory] = await Promise.all([
      registry.list({
        includeHidden: true,
        policy: CreateAgentPolicy({ skillBlacklist: ['A'] }),
      }),
      registry.list({
        includeHidden: true,
        policy: CreateAgentPolicy({ skillWhitelist: ['A'] }),
      }),
      registry.list({ includeHidden: true }),
    ]);
    expect(Object.keys(first)).toEqual(['b']);
    expect(Object.keys(second)).toEqual(['a']);
    expect(Object.keys(inventory)).toEqual(['a', 'b']);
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

  it('logs a warning once for skills that do not follow the specification, but still loads them', async () => {
    const folder = TempFolder();
    WriteSkill(folder, 'good-skill', 'fine');
    mkdirSync(join(folder, 'bad-skill'), { recursive: true });
    writeFileSync(
      join(folder, 'bad-skill', 'SKILL.md'),
      '---\nname: other-name\ndescription: bad\n---\nbody',
    );

    const log = jest.fn();
    const registry = new MCPSkillRegistry({ logger: { log } as any });
    registry.loadSkillsFromFolder(folder);

    // listing re-scans, but we only warn once
    await registry.list();
    await registry.list();

    expect(await registry.list()).toEqual({
      'good-skill': 'fine',
      'other-name': 'bad',
    });
    expect(log).toHaveBeenCalledTimes(1);
    expect(log.mock.calls[0][0].type).toBe('warn');
    expect(log.mock.calls[0][0].content.join('\n')).toContain(
      'must match the name of the skill folder',
    );
  });
});
