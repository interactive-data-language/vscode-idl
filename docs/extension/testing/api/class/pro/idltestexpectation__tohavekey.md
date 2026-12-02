---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toHaveKey

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toHaveKey, key, $
  /_expect_failure
```

Verifies that the expectation value (a hash, orderedhash, or
dictionary) has a key.


## Examples

   ```idl
(it.expects(hash('name', 'luna'))).toHaveKey, 'name'
(it.expects(dictionary('name', 'luna')))._not_.toHaveKey, 'age'
   ```


## Arguments

### key {#arg-0}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=String | Number" />

Specify the key to look for.


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.

