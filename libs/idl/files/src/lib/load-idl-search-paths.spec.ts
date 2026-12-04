import { existsSync } from 'fs';
import { join } from 'path';

import { LoadIDLSearchPaths } from './load-idl-search-paths';

jest.mock('fs', () => ({
  existsSync: jest.fn(),
}));

jest.mock('./get-extension-path', () => ({
  GetExtensionPath: jest.fn((file: string) => `C:/extension/${file}`),
}));

jest.mock('./get-idl-package-path', () => ({
  GetIDLPackagePath: jest.fn(() => 'user-packages'),
}));

jest.mock('./load-envi-paths', () => ({
  LoadENVIPaths: jest.fn(() => []),
}));

describe('LoadIDLSearchPaths', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('warns and skips bundled paths when they are missing', () => {
    jest.mocked(existsSync).mockReturnValue(false);
    const warn = jest
      .spyOn(console, 'warn')
      .mockImplementation(() => undefined);
    const paths = {};
    const idlResourcesPath = 'C:/extension/resources/idl';
    const optionalPaths = [
      join(idlResourcesPath, 'vscode', 'notebooks'),
      join(idlResourcesPath, 'vscode', 'packaging'),
      join(idlResourcesPath, 'idl-test-framework'),
    ];

    expect(LoadIDLSearchPaths(paths)).toBe(false);

    for (let i = 0; i < optionalPaths.length; i++) {
      expect(paths).not.toHaveProperty(optionalPaths[i]);
      expect(warn).toHaveBeenCalledWith(
        `Optional IDL search path not found: "${optionalPaths[i]}". Skipping it.`,
      );
    }
    expect(warn).toHaveBeenCalledTimes(optionalPaths.length);
  });

  it('adds bundled paths with their configured recursion when present', () => {
    jest.mocked(existsSync).mockReturnValue(true);
    const paths = {};
    const idlResourcesPath = 'C:/extension/resources/idl';
    const notebooksPath = join(idlResourcesPath, 'vscode', 'notebooks');
    const packagingPath = join(idlResourcesPath, 'vscode', 'packaging');
    const testFrameworkPath = join(idlResourcesPath, 'idl-test-framework');

    LoadIDLSearchPaths(paths);

    expect(paths).toMatchObject({
      [notebooksPath]: true,
      [packagingPath]: false,
      [testFrameworkPath]: true,
    });
  });
});
