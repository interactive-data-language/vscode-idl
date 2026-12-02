---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toEndWith

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toEndWith, suffix, $
  /_expect_failure, $
  /fold_case
```

Verifies that the expectation value ends with a suffix. For an
array of strings, every element must end with the suffix.


## Examples

   ```idl
(it.expects('image.tif')).toEndWith, '.tif'
(it.expects('IMAGE.TIF')).toEndWith, '.tif', /fold_case
   ```


## Arguments

### suffix {#arg-0}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=String" />

Specify the string that the value should end with.


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.


### fold_case {#kw-fold_case}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

Set this keyword to ignore case.

