---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toHaveLength

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toHaveLength, length, $
  /_expect_failure
```

Verifies that the expectation value has a number of elements. Arrays
and strings use ```n_elements()``` while lists, hashes,
orderedhashes and dictionaries use their item count.


## Examples

   ```idl
(it.expects(findgen(100))).toHaveLength, 100
(it.expects(list(1, 2))).toHaveLength, 2
(it.expects(hash('a', 1)))._not_.toHaveLength, 2
   ```


## Arguments

### length {#arg-0}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=Int" />

Specify the number of elements expected, zero or greater.


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.

