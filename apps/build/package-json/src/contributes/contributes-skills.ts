import { FindFiles, GetExtensionPath } from '@idl/idl/files';
import { basename, dirname } from 'path';

import type { IPackageJSON, IPackageNLS } from '../package.interface';

/**
 * Searches for all SKILL.md (case-sensitive) files under resources/agents/skills/core and
 * resources/agents/skills/idl and adds them to the package.json chatSkills contribution point.
 */
export async function ProcessSkills(
  packageJSON: IPackageJSON,
  nls: IPackageNLS,
) {
  // get all of our contribution points
  const contrib = packageJSON['contributes'];

  /** Folders with skills to publish, ENVI and SAR skills are not included */
  const skillPaths = ['resources/agents/skills/core'];

  /** Skill paths relative to the extension */
  const paths: string[] = [];
  for (let i = 0; i < skillPaths.length; i++) {
    const files = await FindFiles(
      GetExtensionPath(skillPaths[i]),
      '**/*SKILL.md',
    );
    for (let j = 0; j < files.length; j++) {
      paths.push(`./${skillPaths[i]}/${basename(dirname(files[j]))}/SKILL.md`);
    }
  }

  // populate value
  contrib['chatSkills'] = paths
    .sort((a, b) => a.localeCompare(b))
    .map((path) => ({ path }));
}
