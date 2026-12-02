---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toBeBetween

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toBeBetween, low, high, $
  /_expect_failure, $
  /exclusive
```

Verifies that the expectation value is between a low and high
number. The range is inclusive unless `EXCLUSIVE` is set. If
the value is an array, **every** element must be in range.


## Examples

   ```idl
(it.expects(50)).toBeBetween, 0, 100
(it.expects(100))._not_.toBeBetween, 0, 100, /exclusive
   ```


## Arguments

### low {#arg-0}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=Number" />

Specify the lower bound as a numeric scalar.


### high {#arg-1}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=Number" />

Specify the upper bound as a numeric scalar. Must be
greater than or equal to `low`.


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.


### exclusive {#kw-exclusive}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If set, values equal to `low` or `high` are not in range.

