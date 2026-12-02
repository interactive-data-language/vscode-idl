---
prev: false
next: false
outline: deep
---

# IDLTestSuite::suite()

Member of [IDLTestSuite](/testing/api/class/idltestsuite.md)


```idl:no-line-numbers
;+
; :Returns: idltestsuite
;-
result = IDLTestSuite.suite(description, $
  pre_execute = value)
```

Crates a new test object for a test suite.
;


## Arguments

### description {#arg-0}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=String" />

Specify a string description of what the test should do.


## Keywords

### pre_execute {#kw-pre_execute}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=String" />

Set this to the name of a procedure that will be called
before any test in the new suite is created. Defaults to
the value inherited from this suite.

