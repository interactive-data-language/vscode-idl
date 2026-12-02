---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toBeAnArrayOf

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toBeAnArrayOf, type, $
  /_expect_failure
```

Verifies that the expectation value is an array whose type matches
the type specified. Accepts the same type names as ```toBeA```.


## Examples

   ```idl
(it.expects(['a', 'b'])).toBeAnArrayOf, 'string'
(it.expects([1, 2, 3])).toBeAnArrayOf, 'number'
(it.expects('a'))._not_.toBeAnArrayOf, 'string'
   ```


## Arguments

### type {#arg-0}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=String" />

Specify the type that the array should have.


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.

