---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toHaveKeyValue

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toHaveKeyValue, key, value, $
  /_expect_failure
```

Verifies that the expectation value (a hash, orderedhash, or
dictionary) has a key whose value equals another value. See
```toContainEqual``` for how values are compared.


## Examples

   ```idl
(it.expects(hash('name', 'luna'))).toHaveKeyValue, 'name', 'luna'
(it.expects(hash('name', 'luna')))._not_.toHaveKeyValue, 'name', 'sol'
   ```


## Arguments

### key {#arg-0}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=String | Number" />

Specify the key to look for.


### value {#arg-1}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

Specify the value expected for the key.


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.

