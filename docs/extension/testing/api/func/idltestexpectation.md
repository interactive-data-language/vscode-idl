---
prev: false
next: false
outline: deep
---

# IDLTestExpectation()

Returns an instance of the class [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
;+
; :Returns: idltestexpectation
;-
result = IDLTestExpectation(parent_test, value, $
  _ref_extra = value)
```

Init method for test expectations.


## Arguments

### parent_test {#arg-0}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=idltest" />

Specify the parent object.


### value {#arg-1}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

Specify the value for the test.


## Keywords

### _ref_extra {#kw-_ref_extra}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

Specify the keywords VERBOSE, DEBUG, or QUIET on init
and the corresponding object properties will be set
and carry through to child objects.

