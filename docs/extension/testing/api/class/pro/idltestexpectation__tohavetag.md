---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toHaveTag

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toHaveTag, name, $
  /_expect_failure
```

Verifies that the expectation value (a structure) has a tag. Tag
names are not case sensitive.


## Examples

   ```idl
(it.expects({a: 1, b: 2})).toHaveTag, 'a'
(it.expects({a: 1, b: 2})).toHaveTag, ['A', 'b']
(it.expects({a: 1}))._not_.toHaveTag, 'c'
   ```


## Arguments

### name {#arg-0}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=String | Array<String>" />

Specify the tag to look for. When an array is given, every tag
must exist.


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.

