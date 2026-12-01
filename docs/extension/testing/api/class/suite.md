---
prev: false
next: false
outline: deep
---

# Suite

See the function [Suite()](/testing/api/func/suite.md) for creation details

```idl:no-line-numbers
;+
; :Returns: suite
;-
result = Suite(luna, description, $
  _ref_extra = value, $
  , $
  )
```

Init method for the luna test quite object. Should only be
called directly from `luna` object method to create a
suite or from another `Suite` object so that properties
are correctly inherited.

## Known Methods

### Function Methods

| Name                                                      | Description                                 |
| --------------------------------------------------------- | ------------------------------------------- |
| [Suite::suite()](/testing/api/class/func/suite__suite.md) | Crates a new test object for a test suite.  |
| [Suite::test()](/testing/api/class/func/suite__test.md)   | Creates a new test object for a test suite. |

## Known Properties

### children {prop-children}

<Badge type="warning" text="type=List<any>" />

Tests and suites that we create.

### description {prop-description}

<Badge type="warning" text="type=String" />

Description of our test suite.

### file {prop-file}

<Badge type="warning" text="type=String" />

File that the suite was called from.

### is_workbench {prop-is_workbench}

<Badge type="warning" text="type=Long" />

Flag for whether we are running in the workbench.

### logFile {prop-logfile}

<Badge type="warning" text="type=String" />

File that results are logged to.

### luna {prop-luna}

<Badge type="warning" text="type=Luna" />

Parent (or parent of parent) luna object.

### luna_suite {prop-luna_suite}

<Badge type="warning" text="type=suite" />

Suite that created this suite, if any.

### nLevels {prop-nlevels}

<Badge type="warning" text="type=Long" />

Nesting level of this suite.

### passed {prop-passed}

<Badge type="warning" text="type=Long" />

Flag for whether the suite passed.

### platform {prop-platform}

<Badge type="warning" text="type=String" />

Platform that we are running on.

### pre_execute {prop-pre_execute}

<Badge type="warning" text="type=String" />

Procedure to call before a test is run.
