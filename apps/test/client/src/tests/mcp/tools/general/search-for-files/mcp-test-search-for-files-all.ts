import { GetExtensionPath } from '@idl/idl/files';
import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';
import expect from 'expect';

import type { RunnerFunction } from '../../../../runner.interface';
import { CallMCPTool } from '../../../helpers/call-mcp-tool';
import { GetTextContent } from '../../../helpers/get-text-content';

/**
 * Tests for the search for files MCP tool and return multiple file
 * extensions (i.e. dont' filter on extension)
 *
 * If this tool fails, check to make sure that the content in the folder
 * matches the tests.
 */
export const RunMCPTestSearchForFiles_All: RunnerFunction = async (init) => {
  /**
   * Folder for searching
   *
   * @NOTE this needs multiple file extensions (3) present
   */
  const basicDir = GetExtensionPath('tools');

  // Call a tool
  const basicSearch = await CallMCPTool(MCP_TOOL_LOOKUP.SEARCH_FOR_FILES, {
    folderPath: basicDir,
    recursive: true,
  });

  // make sure the tool runs
  expect(basicSearch.isError).toBeFalsy();

  // verify we get one block of content back
  expect(basicSearch.content.length).toEqual(1);

  // init variable
  let basicSearchFiles!: string[];

  // attempt to parse
  try {
    basicSearchFiles = JSON.parse(GetTextContent(basicSearch.content)).map(
      (file: string) => file.replace(basicDir, ''),
    );
  } catch (err) {
    // do nothing
  }

  // make sure we parsed
  expect(basicSearchFiles).toBeTruthy();

  // make sure no matches since no queries
  expect(basicSearchFiles.length).toBeGreaterThanOrEqual(3);

  // verify multiple folders
  const extensions = new Set(
    basicSearchFiles
      .filter((file) => file.includes('.'))
      .map((file) => file.split('.').pop()),
  );
  expect(extensions.size).toBeGreaterThan(1);
};
