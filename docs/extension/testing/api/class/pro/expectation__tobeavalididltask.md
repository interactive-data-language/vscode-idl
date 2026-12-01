---
prev: false
next: false
outline: deep
---

# Expectation::toBeAValidIDLTask

Member of [Expectation](/testing/api/class/expectation.md)

```idl:no-line-numbers
Expectation.toBeAValidIDLTask, $
  /_expect_failure
```

Verifies that the expectation value is a valid IDL
task by using the `idl IDLTask()` function. The
expectations value should be set to the name of a
task.

## Examples

```idl
(it.expects('addition_example')).toBeAValidIDLTask
(it.expects('addition'))._not_.toBeAValidIDLTask
```

## Keywords

### \_expect_failure {#kw-\_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.
