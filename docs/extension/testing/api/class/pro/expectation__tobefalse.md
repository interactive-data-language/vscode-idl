---
prev: false
next: false
outline: deep
---

# Expectation::toBeFalse

Member of [Expectation](/testing/api/class/expectation.md)

```idl:no-line-numbers
Expectation.toBeFalse, $
  /_expect_failure
```

Verifies that the expectation value is falsy by using an
if statement like this:

    if ~(expectationValue) then begin
      ; passed
    endif

## Examples

```idl
(it.expects(!false)).toBeFalse
(it.expects(!true))._not_.toBeFalse
```

## Keywords

### \_expect_failure {#kw-\_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.
