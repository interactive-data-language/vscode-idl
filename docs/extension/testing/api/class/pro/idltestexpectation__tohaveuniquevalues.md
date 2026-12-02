---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toHaveUniqueValues

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toHaveUniqueValues, $
  /_expect_failure
```

Verifies that the expectation value (an array or list) has no
duplicate items. Items are compared as described for
```toContainEqual```, and strings are case sensitive.


## Examples

   ```idl
(it.expects([1, 2, 3])).toHaveUniqueValues
(it.expects(['a', 'A'])).toHaveUniqueValues
(it.expects([1, 2, 2]))._not_.toHaveUniqueValues
   ```


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.

