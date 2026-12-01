---
prev: false
next: false
outline: deep
---

# Expectation::toBeArray

Member of [Expectation](/testing/api/class/expectation.md)

```idl:no-line-numbers
Expectation.toBeArray, $
  /_expect_failure
```

Verifies that the expectation value is an array. A structure or
object reference is an array when it contains more than one element.

## Examples

```idl
(it.expects([1, 2, 3])).toBeArray
(it.expects(42))._not_.toBeArray
```

## Keywords

### \_expect_failure {#kw-\_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.
