---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toThrow

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toThrow, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, $
  /_expect_failure, $
  _ref_extra = value, $
  /debug, $
  /is_function
```

Verifies that running a routine or object method raises an error.
If the expectation value is a string, it is the name of the procedure
(or function, with `is_function`) to call. If the value is an object,
the first argument is the name of the method to call. All remaining
arguments and keywords are passed on. Use `_not_` to verify that a
routine runs without error.


## Examples
```idl
(it.expects('my_pro')).toThrow, badInput
(it.expects('my_function')).toThrow, badInput, /is_function
(it.expects(obj)).toThrow, 'method', badInput
(it.expects('my_pro'))._not_.toThrow, goodInput
```


## Arguments

### arg1 {#arg-0}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

Method name (objects) or first argument for the routine.


### arg2 {#arg-1}

<Badge type="info" text="optional" /><Badge type="info" text="in or out" /><Badge type="warning" text="type=any" />

Optional argument 2 for the routine or method.


### arg3 {#arg-2}

<Badge type="info" text="optional" /><Badge type="info" text="in or out" /><Badge type="warning" text="type=any" />

Optional argument 3 for the routine or method.


### arg4 {#arg-3}

<Badge type="info" text="optional" /><Badge type="info" text="in or out" /><Badge type="warning" text="type=any" />

Optional argument 4 for the routine or method.


### arg5 {#arg-4}

<Badge type="info" text="optional" /><Badge type="info" text="in or out" /><Badge type="warning" text="type=any" />

Optional argument 5 for the routine or method.


### arg6 {#arg-5}

<Badge type="info" text="optional" /><Badge type="info" text="in or out" /><Badge type="warning" text="type=any" />

Optional argument 6 for the routine or method.


### arg7 {#arg-6}

<Badge type="info" text="optional" /><Badge type="info" text="in or out" /><Badge type="warning" text="type=any" />

Optional argument 7 for the routine or method.


### arg8 {#arg-7}

<Badge type="info" text="optional" /><Badge type="info" text="in or out" /><Badge type="warning" text="type=any" />

Optional argument 8 for the routine or method.


### arg9 {#arg-8}

<Badge type="info" text="optional" /><Badge type="info" text="in or out" /><Badge type="warning" text="type=any" />

Optional argument 9 for the routine or method.


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This is
an **internal** keyword and should not be used.


### _ref_extra {#kw-_ref_extra}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

All other keywords are passed to the routine or method.


### debug {#kw-debug}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If set, errors are not caught to make debugging easier.


### is_function {#kw-is_function}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

Set if the routine or method is a function. By default,
the routine or method is a procedure.

