---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toContainString

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toContainString, compare, $
  /_expect_failure
```

Verifies that an expectation value contains
a sub string.


## Examples

   ```idl
(it.expects('the answer is 42')).toContainString, '42'
(it.expects('the answer is 42'))._not_.toContainString, 'question'
   ```


## Arguments

### compare {#arg-0}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=String" />

Specify a string to find in the expectation value.


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.

