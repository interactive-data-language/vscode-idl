---
prev: false
next: false
outline: deep
---

# IDLTestRunner()

Returns an instance of the class [IDLTestRunner](/testing/api/class/idltestrunner.md)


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


## Examples
IDLTestRunner is the test runner. Create it in a file next to `idltest.json`,
run the specs it finds, and write the summary. Each spec file then
creates an `idltestframework` object, which holds suites (`idltestframework.suite`), tests
(`suite.test`), and expectations (`test.expects`):

```idl
; create the runner (uses idltest.json in this file's folder)
s = IDLTestRunner()

; run every spec file and print/write the summary
passed = s.runTests()
s.generateTestSummary

; or run only the specs whose path contains 'strings'
passed = s.runTests(filter = 'strings')
```


## Arguments

### dir {#arg-0}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=String" />

Specify the directory that contains the test files. If not
specified, the directory of the file that created the object is used.


## Keywords

### _ref_extra {#kw-_ref_extra}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

Any other object properties can be specified as keywords
and are set on the object upon creation. If any are specified,
the quiet, verbose, and debug options in the configuration
file are ignored.


### config_file {#kw-config_file}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=String" />

Specify the name or path of an `idltest.json` file. If not
specified, `idltest.json` in `dir` is used if it exists.


### config_path_full {#kw-config_path_full}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

Set this keyword if `CONFIG_FILE` is a fully-qualified path
instead of a path relative to the file that called this routine.


### test_files {#kw-test_files}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Array<String>" />

Specify the test files to run instead of searching `dir`.


### test_source {#kw-test_source}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Array<String>" />

Specify the source files to use for code coverage.

