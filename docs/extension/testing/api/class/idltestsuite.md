---
prev: false
next: false
outline: deep
---

# IDLTestSuite

See the function [IDLTestSuite()](/testing/api/func/idltestsuite.md) for creation details

```idl:no-line-numbers
;+
; :Returns: idltestsuite
;-
result = IDLTestSuite(framework, description, $
  _ref_extra = value, $
  , $
  )
```

Init method for the IDLTestSuite object. Should only be
called directly from `IDLTestFramework` object method to create a
suite or from another `IDLTestSuite` object so that properties
are correctly inherited.


## Known Methods

### Function Methods

| Name | Description |
| --- | --- |
| [IDLTestSuite::suite()](/testing/api/class/func/idltestsuite__suite.md) | Crates a new test object for a test suite. |
| [IDLTestSuite::test()](/testing/api/class/func/idltestsuite__test.md) | Creates a new test object for a test suite. |

## Known Properties

### children {#prop-children}

<Badge type="warning" text="type=List<any>" />

Tests and suites that we create.



### description {#prop-description}

<Badge type="warning" text="type=String" />

Description of our test suite.



### file {#prop-file}

<Badge type="warning" text="type=String" />

File that the suite was called from.



### framework {#prop-framework}

<Badge type="warning" text="type=IDLTestFramework" />

Parent (or parent of parent) IDLTestFramework object.



### is\_workbench {#prop-is-workbench}

<Badge type="warning" text="type=Long" />

Flag for whether we are running in the workbench.



### logFile {#prop-logfile}

<Badge type="warning" text="type=String" />

File that results are logged to.



### nLevels {#prop-nlevels}

<Badge type="warning" text="type=Long" />

Nesting level of this suite.



### parent\_suite {#prop-parent-suite}

<Badge type="warning" text="type=idltestsuite" />

Suite that created this suite, if any.



### passed {#prop-passed}

<Badge type="warning" text="type=Long" />

Flag for whether the suite passed.



### platform {#prop-platform}

<Badge type="warning" text="type=String" />

Platform that we are running on.



### pre\_execute {#prop-pre-execute}

<Badge type="warning" text="type=String" />

Procedure to call before a test is run.



### shown {#prop-shown}

<Badge type="warning" text="type=Byte" />

Flag for whether the heading was printed to the console after a failure.


