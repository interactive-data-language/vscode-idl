---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toFindInArray

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toFindInArray, compare, $
  /_expect_failure
```

Similar to ```expectation.toContain```, this
method verifies that an array has the value `compare` as
one of the elements. This method is specifically restricted
to arrays.


## Examples

   ```idl
(it.expects([1, 2, 42])).toFindInArray, 42
(it.expects(['a', 'b']))._not_.toFindInArray, 'c'
   ```


## Arguments

### compare {#arg-0}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

Specify a scalar value to find in the expectation value array.


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.

