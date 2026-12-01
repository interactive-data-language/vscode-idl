---
prev: false
next: false
outline: deep
---

# Sol::runFile()

Member of [Sol](/testing/api/class/sol.md)

```idl:no-line-numbers
;+
; :Returns: Sol_Result
;-
result = Sol.runFile(file)
```

Runs a single test file in its own child process and
adds it to the results and the code coverage of this object.

## Arguments

### file {#arg-0}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=String" />

Fully-qualified path to the test file. The file does not need
to be one of the files that this object was created with.
