---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toBeTypename

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toBeTypename, type, $
  /_expect_failure
```

Verifies that the typename on an expectation value
matches the specific name. This uses the ```typename()```
function behind the scenes.


## Examples

   ```idl
(it.expects('some string')).toBeTypename, 'string'
(it.expects(42)).toBeTypename, 'long'
   ```


## Arguments

### type {#arg-0}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=String" />

Specify a typename that an expectation
value should have.


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.

