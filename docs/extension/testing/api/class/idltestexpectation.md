---
prev: false
next: false
outline: deep
---

# IDLTestExpectation

See the function [IDLTestExpectation()](/testing/api/func/idltestexpectation.md) for creation details

```idl:no-line-numbers
;+
; :Returns: idltestexpectation
;-
result = IDLTestExpectation(parent_test, value, $
  _ref_extra = value)
```

Init method for test expectations.


## Known Methods

### Procedure Methods

| Name | Description |
| --- | --- |
| [IDLTestExpectation::toBeA](/testing/api/class/pro/idltestexpectation__tobea.md) | Expectation test that makes sure an expectation value matches the type or array of types specified. |
| [IDLTestExpectation::toBeAnArrayOf](/testing/api/class/pro/idltestexpectation__tobeanarrayof.md) | Verifies that the expectation value is an array whose type matches the type specified. |
| [IDLTestExpectation::toBeArray](/testing/api/class/pro/idltestexpectation__tobearray.md) | Verifies that the expectation value is an array. |
| [IDLTestExpectation::toBeAValidENVITask](/testing/api/class/pro/idltestexpectation__tobeavalidenvitask.md) | Verifies that the expectation value is a valid ENVI task by using the ```ENVITask()``` function. |
| [IDLTestExpectation::toBeAValidIDLTask](/testing/api/class/pro/idltestexpectation__tobeavalididltask.md) | Verifies that the expectation value is a valid IDL task by using the ```IDLTask()``` function. |
| [IDLTestExpectation::toBeAValidObject](/testing/api/class/pro/idltestexpectation__tobeavalidobject.md) | Verifies that the expectation value is an object by using the ```obj_valid()``` function. |
| [IDLTestExpectation::toBeBetween](/testing/api/class/pro/idltestexpectation__tobebetween.md) | Verifies that the expectation value is between a low and high number. |
| [IDLTestExpectation::toBeCloseTo](/testing/api/class/pro/idltestexpectation__tobecloseto.md) | Verifies that the expectation value is close to a number, which is useful for floating point math. |
| [IDLTestExpectation::toBeDirectory](/testing/api/class/pro/idltestexpectation__tobedirectory.md) | Verifies that the expectation value (a path, or array of paths) is an existing directory. |
| [IDLTestExpectation::toBeEmpty](/testing/api/class/pro/idltestexpectation__tobeempty.md) | Verifies that the expectation value is empty. |
| [IDLTestExpectation::toBeFalse](/testing/api/class/pro/idltestexpectation__tobefalse.md) | Verifies that the expectation value is falsy by using an if statement like this: |
| [IDLTestExpectation::toBeFalsy](/testing/api/class/pro/idltestexpectation__tobefalsy.md) | Verifies that the expectation value is falsy, which is the opposite of ```toBeTruthy```. |
| [IDLTestExpectation::toBeFile](/testing/api/class/pro/idltestexpectation__tobefile.md) | Verifies that the expectation value (a path, or array of paths) is an existing regular file. |
| [IDLTestExpectation::toBeFinite](/testing/api/class/pro/idltestexpectation__tobefinite.md) | Verifies that the expectation value is finite (not NaN and not infinity). |
| [IDLTestExpectation::toBeGreaterThan](/testing/api/class/pro/idltestexpectation__tobegreaterthan.md) | Verifies that the expectation value is greater than a number. |
| [IDLTestExpectation::toBeGreaterThanOrEqual](/testing/api/class/pro/idltestexpectation__tobegreaterthanorequal.md) | Verifies that the expectation value is greater than or equal to a number. |
| [IDLTestExpectation::toBeInfinite](/testing/api/class/pro/idltestexpectation__tobeinfinite.md) | Verifies that the expectation value is positive or negative infinity. |
| [IDLTestExpectation::toBeInstanceOf](/testing/api/class/pro/idltestexpectation__tobeinstanceof.md) | Verifies that the expectation value is an object that is an instance of a class, including through inheritance (uses ```obj_isa()```). |
| [IDLTestExpectation::toBeLessThan](/testing/api/class/pro/idltestexpectation__tobelessthan.md) | Verifies that the expectation value is less than a number. |
| [IDLTestExpectation::toBeLessThanOrEqual](/testing/api/class/pro/idltestexpectation__tobelessthanorequal.md) | Verifies that the expectation value is less than or equal to a number. |
| [IDLTestExpectation::toBeNaN](/testing/api/class/pro/idltestexpectation__tobenan.md) | Verifies that the expectation value is NaN. |
| [IDLTestExpectation::toBeNull](/testing/api/class/pro/idltestexpectation__tobenull.md) | Verifies that the value of an expectation is null or undefined using IDL's ```isa()``` function with the `null` keyword set. |
| [IDLTestExpectation::toBeSameObject](/testing/api/class/pro/idltestexpectation__tobesameobject.md) | Verifies that the expectation value is the exact same object reference as the compare value. |
| [IDLTestExpectation::toBeScalar](/testing/api/class/pro/idltestexpectation__tobescalar.md) | Verifies that the expectation value is a scalar (a single value). |
| [IDLTestExpectation::toBeSorted](/testing/api/class/pro/idltestexpectation__tobesorted.md) | Verifies that the expectation value (an array or list of real numbers or strings) is sorted. |
| [IDLTestExpectation::toBeTrue](/testing/api/class/pro/idltestexpectation__tobetrue.md) | Verifies that the expectation value is truthy by using an if statement like this: |
| [IDLTestExpectation::toBeTruthy](/testing/api/class/pro/idltestexpectation__tobetruthy.md) | Verifies that the expectation value is truthy. |
| [IDLTestExpectation::toBeTypename](/testing/api/class/pro/idltestexpectation__tobetypename.md) | Verifies that the typename on an expectation value matches the specific name. |
| [IDLTestExpectation::toContain](/testing/api/class/pro/idltestexpectation__tocontain.md) | Verifies that an expectation value contains the specified variable value. |
| [IDLTestExpectation::toContainAll](/testing/api/class/pro/idltestexpectation__tocontainall.md) | Verifies that the expectation value (an array, list, or the values of a hash, orderedhash, or dictionary) contains every one of the values specified. |
| [IDLTestExpectation::toContainAny](/testing/api/class/pro/idltestexpectation__tocontainany.md) | Verifies that the expectation value (an array, list, or the values of a hash, orderedhash, or dictionary) contains at least one of the values specified. |
| [IDLTestExpectation::toContainEqual](/testing/api/class/pro/idltestexpectation__tocontainequal.md) | Verifies that the expectation value (an array, list, or the values of a hash, orderedhash, or dictionary) contains an item equal to the compare value. |
| [IDLTestExpectation::toContainString](/testing/api/class/pro/idltestexpectation__tocontainstring.md) | Verifies that an expectation value contains a sub string. |
| [IDLTestExpectation::toEndWith](/testing/api/class/pro/idltestexpectation__toendwith.md) | Verifies that the expectation value ends with a suffix. |
| [IDLTestExpectation::toEqual](/testing/api/class/pro/idltestexpectation__toequal.md) | Verifies that an expectation value matches a compare value. |
| [IDLTestExpectation::toExecuteENVITask](/testing/api/class/pro/idltestexpectation__toexecuteenvitask.md) | Verifies an expectation value to run the ENVI::Execute method. |
| [IDLTestExpectation::toExecuteIDLTask](/testing/api/class/pro/idltestexpectation__toexecuteidltask.md) | Verifies an expectation value to run the IDLTask::Execute method. |
| [IDLTestExpectation::toExist](/testing/api/class/pro/idltestexpectation__toexist.md) | Verifies that the expectation value (a path, or array of paths) exists, whether it is a file or a directory. |
| [IDLTestExpectation::toFindInArray](/testing/api/class/pro/idltestexpectation__tofindinarray.md) | Similar to ```expectation.toContain```, this method verifies that an array has the value `compare` as one of the elements. |
| [IDLTestExpectation::toHaveDimensions](/testing/api/class/pro/idltestexpectation__tohavedimensions.md) | Verifies that the expectation value has exact dimensions (as returned by ```size(/dimensions)```). |
| [IDLTestExpectation::toHaveKey](/testing/api/class/pro/idltestexpectation__tohavekey.md) | Verifies that the expectation value (a hash, orderedhash, or dictionary) has a key. |
| [IDLTestExpectation::toHaveKeyValue](/testing/api/class/pro/idltestexpectation__tohavekeyvalue.md) | Verifies that the expectation value (a hash, orderedhash, or dictionary) has a key whose value equals another value. |
| [IDLTestExpectation::toHaveLength](/testing/api/class/pro/idltestexpectation__tohavelength.md) | Verifies that the expectation value has a number of elements. |
| [IDLTestExpectation::toHaveMethod](/testing/api/class/pro/idltestexpectation__tohavemethod.md) | Verifies that the expectation value (an object) has a method. |
| [IDLTestExpectation::toHaveSameDimensions](/testing/api/class/pro/idltestexpectation__tohavesamedimensions.md) | Verifies that the expectation value has the same dimensions as another value. |
| [IDLTestExpectation::toHaveTag](/testing/api/class/pro/idltestexpectation__tohavetag.md) | Verifies that the expectation value (a structure) has a tag. |
| [IDLTestExpectation::toHaveUniqueValues](/testing/api/class/pro/idltestexpectation__tohaveuniquevalues.md) | Verifies that the expectation value (an array or list) has no duplicate items. |
| [IDLTestExpectation::toMatchRegex](/testing/api/class/pro/idltestexpectation__tomatchregex.md) | Verifies that an expectation value matches a regular expression. |
| [IDLTestExpectation::toPrint](/testing/api/class/pro/idltestexpectation__toprint.md) | Verifies that running a routine or object method prints some text to the console. |
| [IDLTestExpectation::toRunFunction](/testing/api/class/pro/idltestexpectation__torunfunction.md) | Verifies that the expectation value is a function and can be called with the specified arguments/keywords. |
| [IDLTestExpectation::toRunFunctionMethod](/testing/api/class/pro/idltestexpectation__torunfunctionmethod.md) | Verifies that the expectation value is an object and can run the specified function method with the provided arguments/keywords. |
| [IDLTestExpectation::toRunProcedure](/testing/api/class/pro/idltestexpectation__torunprocedure.md) | Verifies that the expectation value is a procedure and can be called with the specified arguments/keywords. |
| [IDLTestExpectation::toRunProcedureMethod](/testing/api/class/pro/idltestexpectation__torunproceduremethod.md) | Verifies that the expectation value is an object and can run the specified procedure method with the provided arguments/keywords. |
| [IDLTestExpectation::toRunWithin](/testing/api/class/pro/idltestexpectation__torunwithin.md) | Verifies that a routine or object method runs without error and finishes within a number of seconds. |
| [IDLTestExpectation::toStartWith](/testing/api/class/pro/idltestexpectation__tostartwith.md) | Verifies that the expectation value starts with a prefix. |
| [IDLTestExpectation::toStrictEqual](/testing/api/class/pro/idltestexpectation__tostrictequal.md) | Verifies that an expectation value is equal to a compare value and also has the same type and dimensions. |
| [IDLTestExpectation::toThrow](/testing/api/class/pro/idltestexpectation__tothrow.md) | Verifies that running a routine or object method raises an error. |
| [IDLTestExpectation::toThrowMatching](/testing/api/class/pro/idltestexpectation__tothrowmatching.md) | Verifies that running a routine or object method raises an error whose message matches a regular expression. |
| [IDLTestExpectation::toThrowMessage](/testing/api/class/pro/idltestexpectation__tothrowmessage.md) | Verifies that running a routine or object method raises an error whose message contains some text (case sensitive). |

## Known Properties

### \_not\_ {#prop--not-}

<Badge type="warning" text="type=any" />

Placeholder docs for argument, keyword, or property



### file {#prop-file}

<Badge type="warning" text="type=any" />

Placeholder docs for argument, keyword, or property



### flags {#prop-flags}

<Badge type="warning" text="type=any" />

Placeholder docs for argument, keyword, or property



### hasValue {#prop-hasvalue}

<Badge type="warning" text="type=any" />

Placeholder docs for argument, keyword, or property



### is\_not {#prop-is-not}

<Badge type="warning" text="type=any" />

Placeholder docs for argument, keyword, or property



### is\_workbench {#prop-is-workbench}

<Badge type="warning" text="type=any" />

Placeholder docs for argument, keyword, or property



### latestLine {#prop-latestline}

<Badge type="warning" text="type=any" />

Placeholder docs for argument, keyword, or property



### logFile {#prop-logfile}

<Badge type="warning" text="type=any" />

Placeholder docs for argument, keyword, or property



### messages {#prop-messages}

<Badge type="warning" text="type=any" />

Placeholder docs for argument, keyword, or property



### parent\_test {#prop-parent-test}

<Badge type="warning" text="type=any" />

Placeholder docs for argument, keyword, or property



### passed {#prop-passed}

<Badge type="warning" text="type=any" />

Placeholder docs for argument, keyword, or property



### platform {#prop-platform}

<Badge type="warning" text="type=any" />

Placeholder docs for argument, keyword, or property



### value {#prop-value}

<Badge type="warning" text="type=any" />

Placeholder docs for argument, keyword, or property


