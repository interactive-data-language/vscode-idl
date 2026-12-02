---
prev: false
next: false
outline: deep
---

# IDLTestRunner::runFile()

Member of [IDLTestRunner](/testing/api/class/idltestrunner.md)


```idl:no-line-numbers
;+
; :Returns: IDLTestResult
;-
result = IDLTestRunner.runFile(file)
```

Runs a single test file in its own child process and
adds it to the results and the code coverage of this object.


## Arguments

### file {#arg-0}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=String" />

Fully-qualified path to the test file. The file does not need
to be one of the files that this object was created with.

