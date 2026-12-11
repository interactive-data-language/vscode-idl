/**
 * Converts a tags value from skill frontmatter into a list of unique tags.
 *
 * The agentskills.io spec only allows string values in `metadata`, so tags are
 * authored as a space or comma separated string (i.e. `"ENVI SAR"`), but we also
 * accept a YAML list. Tags are de-duplicated case-insensitively and keep the
 * casing of their first occurrence.
 */
export function ParseSkillTags(value: unknown): string[] {
  /** Candidates before we clean up */
  let candidates: string[] = [];

  switch (true) {
    case typeof value === 'string':
      candidates = (value as string).split(/[\s,]+/);
      break;
    case Array.isArray(value):
      candidates = (value as unknown[])
        .filter((item): item is string => typeof item === 'string')
        .flatMap((item) => item.split(/[\s,]+/));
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
