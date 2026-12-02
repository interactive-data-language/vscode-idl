---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toMatchRegex

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toMatchRegex, compare, $
  /_expect_failure
```

Verifies that an expectation value matches a
regular expression.


## Examples

   ```idl
; verify there are numbers in our string
(it.expects('(42)')).toMatchRegex, '[0-9][0-9.]*'
(it.expects('no digits here'))._not_.toMatchRegex, '[0-9]+'
   ```


## Arguments

### compare {#arg-0}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=String" />

Specify a regular expression to find in the expectation
value.


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.

