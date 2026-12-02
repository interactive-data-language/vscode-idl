---
prev: false
next: false
outline: deep
---

# IDLTestRunner::generateTestSummary

Member of [IDLTestRunner](/testing/api/class/idltestrunner.md)


```idl:no-line-numbers
IDLTestRunner.generateTestSummary, file
```

Method that saves detailed information about the
different tests that were run and their coverage.
The log file which is generated will


## Arguments

### file {#arg-0}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=String" />

Specify a fully-qualified filepath to disk where
you want the output to be sent. If not provided, `idltest.log`
in the test directory is used.

