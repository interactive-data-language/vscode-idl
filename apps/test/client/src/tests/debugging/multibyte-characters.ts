import { CleanIDLOutput } from '@idl/idl/idl-interaction-manager';
import { IDL_COMMANDS } from '@idl/shared/extension';
import expect from 'expect';
import * as vscode from 'vscode';

import type { RunnerFunction } from '../runner.interface';

/**
 * Array of test strings including Chinese characters and emojis
 * to verify multi-byte character handling in IDL output
 */
const TEST_STRINGS: string[] = [
  '成功',
  '你好，世界！',
  '中文测试',
  'é',
  'Ã©',
  '😃',
  '🚀 World',
  '🎉 恭喜发财 💰',
];

/**
 * Function that verifies Chinese characters and emojis are properly printed and returned
 * from IDL output without character corruption.
 */
export const MultibyteCharacters: RunnerFunction = async (init) => {
  /**
   * Start IDL
   */
  const started = await vscode.commands.executeCommand(
    IDL_COMMANDS.DEBUG.START,
  );

  // verify we started
  expect(started).toBeTruthy();

  for (let i = 0; i < TEST_STRINGS.length; i++) {
    console.log(`  Checking multibyte output for: "${i}"`);

    const testStr = TEST_STRINGS[i];

    /** Make nice command since VSCode handles that for us */
    const command = `print, '${testStr}'`;

    const res = await init.debug.adapter.evaluate(command, {
      echo: true,
    });

    /** strip new line */
    const cleanRes = CleanIDLOutput(res);

    // compare
    expect(cleanRes).toEqual(testStr);
  }
};
