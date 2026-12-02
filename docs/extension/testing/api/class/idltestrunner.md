---
prev: false
next: false
outline: deep
---

# IDLTestRunner

See the function [IDLTestRunner()](/testing/api/func/idltestrunner.md) for creation details

```idl:no-line-numbers
;+
; :Returns: idltestrunner
;-
result = IDLTestRunner(dir, $
  _ref_extra = value, $
  config_file = value, $
  /config_path_full, $
  test_files = value, $
  test_source = value)
```

Init method for the IDLTestRunner test runner. Locates the test files and
the source files to check for code coverage using the options in
an `idltest.json` configuration file (see `IDLTestConfig`). Without a
configuration file, all `.spec.pro` files in `dir` are run.


## Known Methods

### Procedure Methods

| Name | Description |
| --- | --- |
| [IDLTestRunner::generateTestSummary](/testing/api/class/pro/idltestrunner__generatetestsummary.md) | Method that saves detailed information about the different tests that were run and their coverage. |
| [IDLTestRunner::writeReport](/testing/api/class/pro/idltestrunner__writereport.md) | Writes the results of the last run to disk in a format that other tools, such as continuous integration systems, can read. |

### Function Methods

| Name | Description |
| --- | --- |
| [IDLTestRunner::runFile()](/testing/api/class/func/idltestrunner__runfile.md) | Runs a single test file in its own child process and adds it to the results and the code coverage of this object. |
| [IDLTestRunner::runTests()](/testing/api/class/func/idltestrunner__runtests.md) | Function that runs the tests and returns a simple true or false if everything passed. |

## Known Properties

### config {#prop-config}

<Badge type="warning" text="type=IDLTestConfig" />

Configuration that was loaded for this run



### dir {#prop-dir}

<Badge type="warning" text="type=String" />

Directory to search for files if they arent specified



### files {#prop-files}

<Badge type="warning" text="type=List<String>" />

Files with tests in them



### passed {#prop-passed}

<Badge type="warning" text="type=Boolean" />

True if all tests have passed



### results {#prop-results}

<Badge type="warning" text="type=OrderedHash<IDLTestResult>" />

Result of each test file that was run, by file path



### shared {#prop-shared}

<Badge type="warning" text="type=Boolean" />

True to reuse one child process for all test files



### stopOnFailure {#prop-stoponfailure}

<Badge type="warning" text="type=Boolean" />

True to stop after the first failed test file



### taskEngine {#prop-taskengine}

<Badge type="warning" text="type=String" />

Location of the IDL task engine



### testInfo {#prop-testinfo}

<Badge type="warning" text="type=Hash<any>" />

Like coverage, but for test information



### testSource {#prop-testsource}

<Badge type="warning" text="type=List<String>" />

Regular PRO code files that we are testing



### testStats {#prop-teststats}

<Badge type="warning" text="type=Hash<any>" />

Like coverage stats, but for tests


