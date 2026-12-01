---
prev: false
next: false
outline: deep
---

# Expectation::toBeFile

Member of [Expectation](/testing/api/class/expectation.md)

```idl:no-line-numbers
Expectation.toBeFile, $
  /_expect_failure
```

Verifies that the expectation value (a path, or array of paths)
is an existing regular file.

## Examples

```idl
(it.expects(file_which('plot.pro'))).toBeFile
(it.expects(!dir))._not_.toBeFile
```

## Keywords

### \_expect_failure {#kw-\_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.
