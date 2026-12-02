---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toContainAll

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toContainAll, values, $
  /_expect_failure
```

Verifies that the expectation value (an array, list, or the values
of a hash, orderedhash, or dictionary) contains every one of the
values specified. See ```toContainEqual``` for how items
are compared.


## Examples

   ```idl
(it.expects(['a', 'b', 'c'])).toContainAll, ['a', 'c']
(it.expects([1, 2, 3]))._not_.toContainAll, [1, 4]
   ```


## Arguments

### values {#arg-0}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=Array<any> | List<any>" />

Specify the items to look for. Must contain at least one item.


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.

