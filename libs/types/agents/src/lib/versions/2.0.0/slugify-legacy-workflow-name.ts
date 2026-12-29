/**
 * Converts the name of an ENVI Tool Workflow into the name of the skill that
 * replaced it, which follows the agentskills.io specification (lower-case
 * letters, numbers, and single hyphens, up to 64 characters).
 *
 * Matches how workflow files are converted to skills. This is a copy because
 * migrations are snapshots in time and must not change when other code does.
 */
export function SlugifyLegacyWorkflowName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+/, '')
    .substring(0, 64)
    .replace(/-+$/, '');
}
