/**
 * Converts a tags value from skill frontmatter into a list of unique tags.
 *
 * The agentskills.io specification only allows strings in `metadata`, so tags
 * are a comma-separated string (i.e. `ENVI, SAR`). We split on commas, not on
 * spaces. We also accept a YAML array (i.e. `[ENVI, SAR]`) even though the
 * specification doesn't allow it. Tags are de-duplicated case-insensitively and
 * keep the casing of their first occurrence.
 */
export function ParseSkillTags(value: unknown): string[] {
  /** Candidates before we clean up */
  let candidates: string[] = [];

  switch (true) {
    case typeof value === 'string':
      candidates = (value as string).split(',');
      break;
    case Array.isArray(value):
      candidates = (value as unknown[])
        .filter((item): item is string => typeof item === 'string')
        .flatMap((item) => item.split(','));
      break;
    default:
      break;
  }

  /** Lower-case tags we have already found */
  const found = new Set<string>();
  const tags: string[] = [];

  for (let i = 0; i < candidates.length; i++) {
    const tag = candidates[i].trim();
    const lc = tag.toLowerCase();

    if (tag === '' || found.has(lc)) {
      continue;
    }

    found.add(lc);
    tags.push(tag);
  }

  return tags;
}
