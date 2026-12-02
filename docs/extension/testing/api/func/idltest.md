---
prev: false
next: false
outline: deep
---

# IDLTest()

Returns an instance of the class [IDLTest](/testing/api/class/idltest.md)


```idl:no-line-numbers
;+
; :Returns: idltest
;-
result = IDLTest(parent_suite, description, $
  _ref_extra = value)
```

Init method for the IDL package test suite tests. Should only
be called from an `IDLTestSuite` object an not on it's own.


## Examples
Create tests from a suite with `suite.test`, then create expectations
from the test with `test.expects`. Each expectation checks one value:

```idl
f = IDLTestFramework()
suite = f.suite('my_routine')

; create the test
it = suite.test('returns the sum of two numbers')

; add expectations - pass the value to check to expects()
(it.expects(my_routine(1, 2))).toEqual, 3
(it.expects(my_routine(1, 2)))._not_.toBeNull
```


## Arguments

### parent_suite {#arg-0}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=IDLTestSuite" />

Specify the parent object.


### description {#arg-1}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=String" />

Specify the string description for the suite of tests.


## Keywords

### _ref_extra {#kw-_ref_extra}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

Specify the keywords VERBOSE, DEBUG, or QUIET on init
and the corresponding object properties will be set
and carry through to child objects.

