---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toBeNull

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toBeNull, $
  /_expect_failure
```

Verifies that the value of an expectation is null or
undefined using IDL's ```isa()``` function with the
`null` keyword set.


## Examples

   ```idl
(it.expects(!null)).toBeNull
(it.expects(42))._not_.toBeNull
   ```


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.

