---
prev: false
next: false
outline: deep
---

# Sol

See the function [sol()](/testing/api/func/sol.md) for creation details

```idl:no-line-numbers
;+
; :Returns: sol
;-
result = sol(dir, $
  _ref_extra = value, $
  config_file = value, $
  /config_path_full, $
  test_files = value, $
  test_source = value)
```

Init method for the Sol test runner. Locates the test files and
the source files to check for code coverage using the options in
an `idltest.json` configuration file (see `sol_config`). Without a
configuration file, all `.spec.pro` files in `dir` are run.

## Known Methods

### Procedure Methods

| Name                                                           | Description                                                                                                                |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| [Sol::writeReport](/testing/api/class/pro/sol__writereport.md) | Writes the results of the last run to disk in a format that other tools, such as continuous integration systems, can read. |

### Function Methods

| Name                                                        | Description                                                                                                       |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| [Sol::runFile()](/testing/api/class/func/sol__runfile.md)   | Runs a single test file in its own child process and adds it to the results and the code coverage of this object. |
| [Sol::runTests()](/testing/api/class/func/sol__runtests.md) | Function that runs the tests and returns a simple true or false if everything passed.                             |

## Known Properties

### config {prop-config}

<Badge type="warning" text="type=sol_config" />

Configuration that was loaded for this run

### dir {prop-dir}

<Badge type="warning" text="type=String" />

Directory to search for files if they arent specified

### files {prop-files}

<Badge type="warning" text="type=List<String>" />

Files with tests in them

### passed {prop-passed}

<Badge type="warning" text="type=Boolean" />

True if all tests have passed

### results {prop-results}

<Badge type="warning" text="type=OrderedHash<Sol_Result>" />

Result of each test file that was run, by file path

### shared {prop-shared}

<Badge type="warning" text="type=Boolean" />

True to reuse one child process for all test files

### stopOnFailure {prop-stoponfailure}

<Badge type="warning" text="type=Boolean" />

True to stop after the first failed test file

### taskEngine {prop-taskengine}

<Badge type="warning" text="type=String" />

Location of the IDL task engine

### testInfo {prop-testinfo}

<Badge type="warning" text="type=Hash<any>" />

Like coverage, but for test information

### testSource {prop-testsource}

<Badge type="warning" text="type=List<String>" />

Regular PRO code files that we are testing

### testStats {prop-teststats}

<Badge type="warning" text="type=Hash<any>" />

Like coverage stats, but for tests
