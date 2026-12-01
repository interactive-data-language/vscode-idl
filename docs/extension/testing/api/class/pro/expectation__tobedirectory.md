---
prev: false
next: false
outline: deep
---

# Expectation::toBeDirectory

Member of [Expectation](/testing/api/class/expectation.md)

```idl:no-line-numbers
Expectation.toBeDirectory, $
  /_expect_failure
```

Verifies that the expectation value (a path, or array of paths)
is an existing directory.

## Examples

```idl
(it.expects(!dir)).toBeDirectory
(it.expects(file_which('plot.pro')))._not_.toBeDirectory
```

## Keywords

### \_expect_failure {#kw-\_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.
