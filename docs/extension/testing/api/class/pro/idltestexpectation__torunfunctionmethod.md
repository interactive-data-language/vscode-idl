---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toRunFunctionMethod

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toRunFunctionMethod, method, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, $
  /_expect_failure, $
  _ref_extra = value, $
  /debug, $
  output = value, $
  /time
```

Verifies that the expectation value is an object and can
run the specified function method with the provided
arguments/keywords.

Note that, if you need to test a static method, you can use
one of the two following approaches:

```idl
(it.expects('execute')).toRunFunction, 'someObj.staticMethod()'
(it.expects(1)).toEqual, execute('someObj.staticMethod()')
```


## Examples
```idl
; create an object
e = it.expects(plot(/test, /buffer))

; run a function method and keep the result
e.toRunFunctionMethod, 'copyWindow', output = value

; verify result
(it.expects(value))._not_.toBeNull
```


## Arguments

### method {#arg-0}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=String" />

Specify the method that you want to run.


### arg1 {#arg-1}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

First argument passed on to the method being called.


### arg2 {#arg-2}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

Second argument passed on to the method being called.


### arg3 {#arg-3}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

Third argument passed on to the method being called.


### arg4 {#arg-4}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

Fourth argument passed on to the method being called.


### arg5 {#arg-5}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

Fifth argument passed on to the method being called.


### arg6 {#arg-6}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

Sixth argument passed on to the method being called.


### arg7 {#arg-7}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

Seventh argument passed on to the method being called.


### arg8 {#arg-8}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

Eighth argument passed on to the method being called.


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This is
an **internal** keyword and should not be used.


### _ref_extra {#kw-_ref_extra}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

All other specified keywords will be passed to the method
that is being called.


### debug {#kw-debug}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If set, errors in the procedure/function will be stopped
on to make it easier to debug errors.


### output {#kw-output}

<Badge type="info" text="optional" /><Badge type="info" text="output" /><Badge type="warning" text="type=any" />

Keyword that contains the result of running the function and
can be useful to verify the return value.


### time {#kw-time}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If set, the time to run the function will be added to the test
summary. Note that this is different from profiling the tests
and only times this specific function call.

