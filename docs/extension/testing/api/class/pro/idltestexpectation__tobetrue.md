---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toBeTrue

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toBeTrue, $
  /_expect_failure
```

Verifies that the expectation value is truthy by using an
if statement like this:

    if (expectationValue) then begin
      ; passed
    endif


## Examples

   ```idl
(it.expects(!true)).toBeTrue
(it.expects(!false))._not_.toBeTrue
   ```


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.

