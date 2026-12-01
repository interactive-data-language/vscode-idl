---
prev: false
next: false
outline: deep
---

# Luna

See the function [luna()](/testing/api/func/luna.md) for creation details

```idl:no-line-numbers
;+
; :Returns: luna
;-
result = luna(routines, $
  _ref_extra = value, $
  bridge_debug_log = value, $
  config_file = value, $
  log_file = value, $
  /no_log, $
  /no_routines, $
  /profile)
```

Init method for the luna code tester. You are only allowed
to call this routine from a main level program so that it
will work correctly with sol, the code test runner.

**Note**: this object can only be created from main level
programs.

## Known Methods

### Procedure Methods

| Name                                                                             | Description                                                                                                      |
| -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| [Luna::checkStatus](/testing/api/class/pro/luna__checkstatus.md)                 | Procedure method that checks status and raises an expection if we have failed any tests.                         |
| [Luna::generateTestSummary](/testing/api/class/pro/luna__generatetestsummary.md) | Method that prints test summary to the IDL Console for quick visualization of how the overall test process went. |

### Function Methods

| Name                                                            | Description                                                 |
| --------------------------------------------------------------- | ----------------------------------------------------------- |
| [Luna::getStatus()](/testing/api/class/func/luna__getstatus.md) | Method that returns if we have passed or not as true/false. |
| [Luna::suite()](/testing/api/class/func/luna__suite.md)         | Creates a new test suite.                                   |

## Known Properties

### dir {prop-dir}

<Badge type="warning" text="type=String" />

Directory we are running tests in.

### failureMessages {prop-failuremessages}

<Badge type="warning" text="type=List<String>" />

Description of each failed expectation, in the same order as failures.

### failures {prop-failures}

<Badge type="warning" text="type=List<String>" />

Files and lines where there are failures.

### file {prop-file}

<Badge type="warning" text="type=String" />

File we come from.

### generatedSummary {prop-generatedsummary}

<Badge type="warning" text="type=Long" />

Flag for whether the test summary has been generated.

### is_workbench {prop-is_workbench}

<Badge type="warning" text="type=Int" />

Flag for whether we are running in the workbench.

### logFile {prop-logfile}

<Badge type="warning" text="type=String" />

Path to a file on disk where we can log.

### nFailed {prop-nfailed}

<Badge type="warning" text="type=Long" />

Number of tests that we have failed.

### nTests {prop-ntests}

<Badge type="warning" text="type=Long" />

Number of tests that we have.

### passed {prop-passed}

<Badge type="warning" text="type=Long" />

Flag for whether all tests have passed.

### platform {prop-platform}

<Badge type="warning" text="type=String" />

Platform that we are running on.

### routine_name {prop-routine_name}

<Badge type="warning" text="type=String" />

Name of the routine/file we are processing.

### startTime {prop-starttime}

<Badge type="warning" text="type=Double" />

Time in seconds when the tests started, used for the summary.

### suites {prop-suites}

<Badge type="warning" text="type=List<suite>" />

All test suites that we create.
