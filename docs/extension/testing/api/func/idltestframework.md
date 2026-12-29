---
prev: false
next: false
outline: deep
---

# IDLTestFramework()

Returns an instance of the class [IDLTestFramework](/testing/api/class/idltestframework.md)


```idl:no-line-numbers
;+
; :Returns: idltestframework
;-
result = IDLTestFramework(routines, $
  _ref_extra = value, $
  bridge_debug_log = value, $
  config_file = value, $
  log_file = value, $
  /no_log, $
  /no_routines, $
  os_filter = value, $
  /profile)
```

Init method for the IDLTestFramework code tester. You are only allowed
to call this routine from a main level program so that it
will work correctly with IDLTestRunner, the code test runner.

**Note**: this object can only be created from main level
programs.


## Examples
Create an IDLTestFramework at the top of a `.spec.pro` file, then build the
hierarchy IDLTestFramework -> suite -> test -> expectation:

```idl
compile_opt idl2

; create IDLTestFramework (main level programs only)
f = IDLTestFramework()

; group related tests in a suite
suite = f.suite('my_routine')

; describe one behavior with a test
it = suite.test('adds two numbers')

; verify the result with an expectation
(it.expects(my_routine(1, 2))).toEqual, 3

end
```

Run the file on its own or with `IDLTestRunner`. Failures print to the console
and a `.log` file is saved next to the file only when a test fails or
the file cannot be run. Calling `f.generateTestSummary` is optional, it prints
the totals and adds the code coverage analysis to the log.


## Arguments

### routines {#arg-0}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=String | Array<String>" />

Specify an array of strings that represents the routines
that this IDLTestFramework object will be testing. The routines
represent the highest priority names in a PRO code file. For
example, to specify that we are testing the routines in
myawesomeroutine.pro, you would specify 'myawesomeroutine'
as the routine name.

This is used for information about things like code coverage,
profiling, and validates that the routines can actually be
compiled for testing. If this is not specified, then we
take an educated guess at the routine being tested based
on the file where this is called from.

For example, if we call this from IDLTestFramework__define.spec.pro then
we assume that the routine being tested is IDLTestFramework__define. The
same goes for this being called from IDLTestFramework__define.pro where
we assume the routine is IDLTestFramework__define.

The reason that you are allowed to specify multiple routines
is that, one test suite may be covering all the routines in
multiple files and this ensures that all of the code coverage
information is tracked for each of those separate files.


## Keywords

### _ref_extra {#kw-_ref_extra}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

Specify the keywords VERBOSE, DEBUG, or QUIET on init
and the corresponding object properties will be set
and carry through to child objects.


### bridge_debug_log {#kw-bridge_debug_log}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=String" />

If `CONFIG_FILE` is not set and no `idltest.json` is found, then you
can specify the base name of any file that all debug
information will be written to. The file will be generated
in IDL's current directory.


### config_file {#kw-config_file}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=String" />

Specify the fully-qualified or relative filepath to a
configuration file for your tests (see `IDLTestConfig`). The
file must exist. If not set, the `idltest.json` closest to the
test file (in its folder or a parent folder) is used, otherwise
default settings apply. You
can use `/` or `\\` in the relative paths and it will resolve
the location.


### log_file {#kw-log_file}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=String" />

Specify the fully qualified filepath to a file on disk
where you want the debug log information to go if you want
to override the default behavior. If this file exists on
disk, then the contents will be truncated.


### no_log {#kw-no_log}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If set, then no log file will be generated.


### no_routines {#kw-no_routines}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

When set, this keyword indicates that there are no routines
to check for syntax errors.


### os_filter {#kw-os_filter}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=String | Array<String>" />

Skip this spec if any entry matches `!version.os` or `!version.os + ':' + !version.arch`
(case insensitive). For example, `os_filter = ['darwin:arm64', 'linux']`.
Specify on the first framework object in the file.


### profile {#kw-profile}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If set, then all routines will be watched by the profiler
to determine performance information about them.

