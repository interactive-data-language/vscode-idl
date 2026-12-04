import { existsSync } from 'fs';
import { join } from 'path';

import type { IFolderRecursion } from './find-files.interface';
import { GetExtensionPath } from './get-extension-path';
import { GetIDLPackagePath } from './get-idl-package-path';
import { LoadENVIPaths } from './load-envi-paths';

/**
 * Track additional search paths from:
 *
 * 1. The extension
 * 2. User IDL packages folder
 * 3. ENVI's package preference location (if ENVI installed, from ENVI preference file)
 */
export function LoadIDLSearchPaths(
  paths: IFolderRecursion,
  idlBin?: string,
): boolean {
  // Add bundled IDL paths when present; not every package includes all of them.
  const idlResourcesPath = GetExtensionPath('resources/idl');
  const optionalPaths: [string, boolean][] = [
    [join(idlResourcesPath, 'vscode', 'notebooks'), true],
    [join(idlResourcesPath, 'vscode', 'packaging'), false],
    [join(idlResourcesPath, 'idl-test-framework'), true],
  ];
  for (let i = 0; i < optionalPaths.length; i++) {
    const [path, recursive] = optionalPaths[i];
    if (existsSync(path)) {
      paths[path] = recursive;
    } else {
      console.warn(
        `Optional IDL search path not found: "${path}". Skipping it.`,
      );
    }
  }

  // check for .idl package folder and auto-add if it exists
  const packageDir = GetIDLPackagePath();
  if (existsSync(packageDir)) {
    paths[packageDir] = true;
  }

  // return if we don't have a folder
  if (!idlBin) {
    return false;
  }

  /** Load folders where custom content for ENVI lives */
  const enviPaths = LoadENVIPaths(idlBin);

  // add all paths to the index
  for (let i = 0; i < enviPaths.length; i++) {
    paths[enviPaths[i]] = true;
  }

  // return if we found ENVI paths
  return enviPaths.length > 0;
}
