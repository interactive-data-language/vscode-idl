# Running Tests

::: warning Preview
Testing and the related agent skills are a preview feature. Details may change as we refine them.
:::

## Run One Spec

Use **Compile + Run** on the spec file in IDL for VSCode. Depending on your settings, you may not see anything in the output. For example:

- When an error happens, you'll see why there was an error and a helper so you can find the problem code

```
  %FAILED% expected to be a valid envi task (0.01 s, overridden)

    Expected: to be a valid envi task
    Received: 'SubsetRaster'

      15 |     it = suite.test('can be negated')
      16 |       e = envi(/headless)
    > 17 |       (it.expects('SubsetRaster')).toBeAValidENVITask
      18 |
      19 |     it = suite.test('passes for an ENVI task')

    at C:\Users\tobeavalidenvitask.spec.pro:17
```

- If you want to see print statements for each test as it executes, use the `verbose` output level option

- To stop on errors while you work, add `/debug` to `IDLTestFramework()` or set `debug` in `idltest.json`. Use `IDLTestFramework(/no_log)` to skip writing a log file. A log is only written next to the spec when an expectation fails or the spec can't be run, and the test runner generates that log for you.

## Run Everything with the Test Runner

`IDLTestRunner` finds the specs in a folder (using `idltest.json` when present), runs each one in a clean IDL process, and summarizes the results.

```idl
r = IDLTestRunner('C:\path\to\repo')              ; only needed if not next to idltest.json
passed = r.runTests()                             ; returns true if everything passed
passed = r.runTests(filter = 'strings')           ; only specs with "strings" in the path
result = r.runFile('C:\path\to\a.spec.pro')       ; one file
r.writeReport, 'results.xml'                      ; JUnit XML, or use .json
```

- A passing file prints `Processed file N of M in X.X s (path)`
- A failing file prints `%FAILED%` with `Error:` and `Location:`
- An error in one file, like a syntax error, is recorded as `%ERROR%` and doesn't stop the others
- `no_restart` on `runTests` reuses one IDL process

Each result has `file`, `status` (`passed`, `skipped`, `failed`, or `error`), `passed`, `nTests`, `nFailed`, `duration`, and `message`.

Use `f = IDLTestFramework(os_filter = 'darwin:arm64')` at the start of a spec to skip it on ARM64 macOS. The runner prints `Skipped test based on OS filter`, counts the file separately, and records zero tests without failing the run. Use an OS alone for all architectures or an array to skip multiple platforms.

## Run Tests with an Agent

The `idl-run-tests` skill has IDL Agent use the extension's tools to run a single spec or the full suite, then summarize the pass/fail result and each failure.

## Troubleshooting

- Check the log files first, they include a full traceback. A spec only has a log if it failed or couldn't run
- If routines aren't found, check that your code is on IDL's path, then restart IDL
- New or renamed files aren't seen by a running session, make sure to rRestart IDL after adding them or manually compile
- Because the test runner uses the IDL_IDLBridge, you may see errors that aren't real. [Open an issue](https://github.com/interactive-data-language/vscode-idl/issues) and we will take a look
