---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toBeAValidIDLTask

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toBeAValidIDLTask, $
  /_expect_failure
```

Verifies that the expectation value is a valid IDL
task by using the ```IDLTask()``` function. The
expectations value should be set to the name of a
task.


## Examples

   ```idl
(it.expects('addition_example')).toBeAValidIDLTask
(it.expects('addition'))._not_.toBeAValidIDLTask
   ```


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.

