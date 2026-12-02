---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toBeNaN

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toBeNaN, $
  /_expect_failure
```

Verifies that the expectation value is NaN. If the value
is an array, **every** element must be NaN.


## Examples

   ```idl
(it.expects(!values.f_nan)).toBeNaN
(it.expects(5.0))._not_.toBeNaN
   ```


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.

