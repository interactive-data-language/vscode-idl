---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toRunFunction

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toRunFunction, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, $
  /_expect_failure, $
  _ref_extra = value, $
  /debug, $
  output = value, $
  /time
```

Verifies that the expectation value is a function and can
be called with the specified arguments/keywords.


## Examples
```idl
; run a function
(it.expects('my_func')).toRunFunction

; return a value from our function and verify result
(it.expects('my_func')).toRunFunction, output = value
(it.expects(value))._not_.toBeNull
```


## Arguments

### arg1 {#arg-0}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

First argument passed on to the function being called.


### arg2 {#arg-1}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

Second argument passed on to the function being called.


### arg3 {#arg-2}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

Third argument passed on to the function being called.


### arg4 {#arg-3}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

Fourth argument passed on to the function being called.


### arg5 {#arg-4}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

Fifth argument passed on to the function being called.


### arg6 {#arg-5}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

Sixth argument passed on to the function being called.


### arg7 {#arg-6}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

Seventh argument passed on to the function being called.


### arg8 {#arg-7}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

Eighth argument passed on to the function being called.


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This is
an **internal** keyword and should not be used.


### _ref_extra {#kw-_ref_extra}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

All other specified keywords will be passed to the function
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

