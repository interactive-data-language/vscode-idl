---
prev: false
next: false
outline: deep
---

# IDLTest

See the function [IDLTest()](/testing/api/func/idltest.md) for creation details

```idl:no-line-numbers
;+
; :Returns: idltest
;-
result = IDLTest(parent_suite, description, $
  _ref_extra = value)
```

Init method for the IDL package test suite tests. Should only
be called from an `IDLTestSuite` object an not on it's own.


## Known Methods

### Function Methods

| Name | Description |
| --- | --- |
| [IDLTest::expects()](/testing/api/class/func/idltest__expects.md) | This method generates a new expectation for a test to pass or fail. |

## Known Properties

### description {#prop-description}

<Badge type="warning" text="type=String" />

Test description.



### expectations {#prop-expectations}

<Badge type="warning" text="type=List<IDLTestExpectation>" />

Expectations that belong to this test.



### file {#prop-file}

<Badge type="warning" text="type=String" />

File that the test was called from.



### is\_workbench {#prop-is-workbench}

<Badge type="warning" text="type=Long" />

Flag for whether we are running in the workbench.



### lastTime {#prop-lasttime}

<Badge type="warning" text="type=Double" />

Time in seconds when the last expectation finished.



### logFile {#prop-logfile}

<Badge type="warning" text="type=String" />

File that results are logged to.



### parent\_suite {#prop-parent-suite}

<Badge type="warning" text="type=IDLTestSuite" />

Parent suite.



### passed {#prop-passed}

<Badge type="warning" text="type=Long" />

Flag for whether the test passed.



### platform {#prop-platform}

<Badge type="warning" text="type=String" />

Platform that we are running on.



### shown {#prop-shown}

<Badge type="warning" text="type=Byte" />

Flag for whether the heading was printed to the console after a failure.


