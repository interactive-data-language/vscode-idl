---
prev: false
next: false
outline: deep
---

# IDLTest::expects()

Member of [IDLTest](/testing/api/class/idltest.md)


```idl:no-line-numbers
;+
; :Returns: IDLTestExpectation
;-
result = IDLTest.expects(value)
```

This method generates a new expectation for a test to pass
or fail.


## Arguments

### value {#arg-0}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

Specify any value for the test expectation if needed. Some
tests do not require a value to be present for validation.

