---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toBeFalsy

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toBeFalsy, $
  /_expect_failure
```

Verifies that the expectation value is falsy, which is the
opposite of ```toBeTruthy```. A value is falsy if it is
missing (`!null`), an empty string, zero, a null pointer or
object, or an empty list, hash, orderedhash or dictionary.


## Examples

   ```idl
(it.expects('')).toBeFalsy
(it.expects(0)).toBeFalsy
(it.expects(!null)).toBeFalsy
(it.expects(list())).toBeFalsy
   ```


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.

