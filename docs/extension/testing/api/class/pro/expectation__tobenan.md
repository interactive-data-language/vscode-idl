---
prev: false
next: false
outline: deep
---

# Expectation::toBeNaN

Member of [Expectation](/testing/api/class/expectation.md)

```idl:no-line-numbers
Expectation.toBeNaN, $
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

### \_expect_failure {#kw-\_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.
