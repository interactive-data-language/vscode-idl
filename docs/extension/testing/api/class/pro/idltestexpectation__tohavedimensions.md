---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toHaveDimensions

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toHaveDimensions, dims, $
  /_expect_failure
```

Verifies that the expectation value has exact dimensions (as
returned by ```size(/dimensions)```). Object references are
not supported and a scalar has the dimensions 0.


## Examples

   ```idl
(it.expects(bytarr(512, 512, 3))).toHaveDimensions, [512, 512, 3]
(it.expects(findgen(5)))._not_.toHaveDimensions, [6]
   ```


## Arguments

### dims {#arg-0}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=Int | Array<Int>" />

Specify the expected dimensions.


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.

