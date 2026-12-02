---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toBeScalar

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toBeScalar, $
  /_expect_failure
```

Verifies that the expectation value is a scalar (a single
value). Null is not a scalar. A structure or object reference is
a scalar when it contains exactly one element.


## Examples

   ```idl
(it.expects(42)).toBeScalar
(it.expects('text')).toBeScalar
(it.expects([1, 2]))._not_.toBeScalar
   ```


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.

