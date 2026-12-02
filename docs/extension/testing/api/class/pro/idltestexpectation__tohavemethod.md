---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toHaveMethod

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toHaveMethod, name, $
  /_expect_failure
```

Verifies that the expectation value (an object) has a method.
The method name is not case sensitive and may be a function
or a procedure method.


## Examples

   ```idl
(it.expects(list())).toHaveMethod, 'add'
(it.expects(list()))._not_.toHaveMethod, 'bogus'
   ```


## Arguments

### name {#arg-0}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=String" />

Specify the name of the method to look for.


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.

