---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toContainEqual

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toContainEqual, compare, $
  /_expect_failure
```

Verifies that the expectation value (an array, list, or the values
of a hash, orderedhash, or dictionary) contains an item equal to the
compare value. Unlike ```toContain```, structures, lists, hashes
and other nested values are compared by their contents. Scalar
numbers and strings are compared with ```eq```.


## Examples

   ```idl
(it.expects(list({a: 1}, {a: 2}))).toContainEqual, {a: 2}
(it.expects(list(list(1, 2), list(3)))).toContainEqual, list(3)
   ```


## Arguments

### compare {#arg-0}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

Specify the item to look for.


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.

