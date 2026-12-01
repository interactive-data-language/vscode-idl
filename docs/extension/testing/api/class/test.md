---
prev: false
next: false
outline: deep
---

# Test

See the function [Test()](/testing/api/func/test.md) for creation details

```idl:no-line-numbers
;+
; :Returns: test
;-
result = Test(luna_suite, description, $
  _ref_extra = value)
```

Init method for the IDL package test suite tests. Should only
be called from a `Suite` object an not on it's own.

## Known Methods

### Function Methods

| Name                                                        | Description                                                         |
| ----------------------------------------------------------- | ------------------------------------------------------------------- |
| [Test::expects()](/testing/api/class/func/test__expects.md) | This method generates a new expectation for a test to pass or fail. |

## Known Properties

### description {prop-description}

<Badge type="warning" text="type=String" />

Test description.

### expectations {prop-expectations}

<Badge type="warning" text="type=List<Expectation>" />

Expectations that belong to this test.

### file {prop-file}

<Badge type="warning" text="type=String" />

File that the test was called from.

### is_workbench {prop-is_workbench}

<Badge type="warning" text="type=Long" />

Flag for whether we are running in the workbench.

### lastTime {prop-lasttime}

<Badge type="warning" text="type=Double" />

Time in seconds when the last expectation finished.

### logFile {prop-logfile}

<Badge type="warning" text="type=String" />

File that results are logged to.

### luna_suite {prop-luna_suite}

<Badge type="warning" text="type=Suite" />

Parent suite.

### passed {prop-passed}

<Badge type="warning" text="type=Long" />

Flag for whether the test passed.

### platform {prop-platform}

<Badge type="warning" text="type=String" />

Platform that we are running on.
