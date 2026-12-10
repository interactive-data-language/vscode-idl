import { downloadAndUnzipVSCode, runTests } from '@vscode/test-electron';
import { join } from 'path';
import { Writable } from 'stream';

/** Matches internal VS Code logs like "[LogName] message" or "[main 2026-...] message" */
// eslint-disable-next-line no-control-regex
const VSCODE_LOG_LINE = /^(\x1b\[\d+m)?\[[\w:. -]+\]/;

/** Set `SHOW_VSCODE_LOGS=1` to disable filtering */
const SHOW_VSCODE_LOGS = process.env['SHOW_VSCODE_LOGS'] === '1';

/**
 * Creates a stream that forwards output to the target, dropping internal VS Code log lines
 */
function createFilteredStream(target: NodeJS.WriteStream) {
  let pending = '';

  return new Writable({
    write(chunk, _encoding, callback) {
      pending += chunk.toString();
      const lines = pending.split('\n');
      pending = lines.pop() ?? '';
      for (let i = 0; i < lines.length; i++) {
        if (!VSCODE_LOG_LINE.test(lines[i])) {
          target.write(lines[i] + '\n');
        }
      }
      callback();
    },
    final(callback) {
      if (pending && !VSCODE_LOG_LINE.test(pending)) {
        target.write(pending);
      }
      callback();
    },
  });
}

async function go() {
  try {
    /** Development folder, hover help below in runTests */
    const extensionDevelopmentPath = process.cwd();

    /** Path to test file, hover help below in runTests */
    const extensionTestsPath = join(
      process.cwd(),
      'dist',
      'apps',
      'test',
      'client',
      'main.js',
    );

    // Download VSCode version we want to use
    console.log('Downloading VSCode...');
    const vscodeExecutablePath = await downloadAndUnzipVSCode('1.147.0');

    /**
     * Run tests with the downloaded VSCode
     * GitHub Copilot Chat extension will be installed via launchArgs
     */
    await runTests({
      vscodeExecutablePath,
      extensionDevelopmentPath,
      extensionTestsPath,
      launchArgs: ['--install-extension', 'GitHub.copilot-chat', '--force'],
      ...(SHOW_VSCODE_LOGS
        ? {}
        : {
            stdout: createFilteredStream(process.stdout),
            stderr: createFilteredStream(process.stderr),
          }),
    });
  } catch (err) {
    console.error('Failed to run tests', err);
    process.exit(1);
  }
}

go();
