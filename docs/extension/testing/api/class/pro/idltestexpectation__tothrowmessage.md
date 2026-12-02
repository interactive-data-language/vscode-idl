---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toThrowMessage

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toThrowMessage, text, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, $
  /_expect_failure, $
  _ref_extra = value, $
  /debug, $
  /is_function
```

Verifies that running a routine or object method raises an error
whose message contains some text (case sensitive). The routine is
specified and called as described for ```toThrow```.


## Examples
```idl
(it.expects('my_pro')).toThrowMessage, 'file not found', badInput
(it.expects('my_function')).toThrowMessage, 'file not found', badInput, /is_function
(it.expects(obj)).toThrowMessage, 'bad value', 'method', badInput
```


## Arguments

### text {#arg-0}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=String" />

Specify text the error message must contain.


### arg1 {#arg-1}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=any" />

Method name (objects) or first argument for the routine.


### arg2 {#arg-2}

<Badge type="info" text="optional" /><Badge type="info" text="in or out" /><Badge type="warning" text="type=any" />

Optional argument 2 for the routine or method.


### arg3 {#arg-3}

<Badge type="info" text="optional" /><Badge type="info" text="in or out" /><Badge type="warning" text="type=any" />

Optional argument 3 for the routine or method.


### arg4 {#arg-4}

<Badge type="info" text="optional" /><Badge type="info" text="in or out" /><Badge type="warning" text="type=any" />

Optional argument 4 for the routine or method.


### arg5 {#arg-5}

<Badge type="info" text="optional" /><Badge type="info" text="in or out" /><Badge type="warning" text="type=any" />

Optional argument 5 for the routine or method.


### arg6 {#arg-6}

<Badge type="info" text="optional" /><Badge type="info" text="in or out" /><Badge type="warning" text="type=any" />

Optional argument 6 for the routine or method.


### arg7 {#arg-7}

<Badge type="info" text="optional" /><Badge type="info" text="in or out" /><Badge type="warning" text="type=any" />

Optional argument 7 for the routine or method.


### arg8 {#arg-8}

<Badge type="info" text="optional" /><Badge type="info" text="in or out" /><Badge type="warning" text="type=any" />

Optional argument 8 for the routine or method.


### arg9 {#arg-9}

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

