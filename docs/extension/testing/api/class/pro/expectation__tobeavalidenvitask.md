---
prev: false
next: false
outline: deep
---

# Expectation::toBeAValidENVITask

Member of [Expectation](/testing/api/class/expectation.md)

```idl:no-line-numbers
Expectation.toBeAValidENVITask, $
  /_expect_failure
```

Verifies that the expectation value is a valid ENVI
task by using the `idl ENVITask()` function. The
expectations value should be set to the name of a
task.

## Examples

```idl
; make sure that ENVI has started - an error is
; thrown if it is not
e = envi(/headless)
(it.expects('SubsetRaster')).toBeAValidENVITask
(it.expects('MyCustomTaskNotInstaller'))._not_.toBeAValidENVITask
```

## Keywords

### \_expect_failure {#kw-\_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.
