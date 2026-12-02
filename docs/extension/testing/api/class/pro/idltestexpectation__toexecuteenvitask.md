---
prev: false
next: false
outline: deep
---

# IDLTestExpectation::toExecuteENVITask

Member of [IDLTestExpectation](/testing/api/class/idltestexpectation.md)


```idl:no-line-numbers
IDLTestExpectation.toExecuteENVITask, $
  /_expect_failure
```

Verifies an expectation value to run the ENVI::Execute
method. The expectation value must be an ENVI Task.


## Examples
```idl
; make sure to start ENVI
e = envi(/headless)

; create an ENVI task
task = ENVITask('SubsetRaster')

; open an input file
file = filepath('qb_boulder_msi', subdir = ['data'], $
  root_dir = e.root_dir)
raster = e.openRaster(file)

; specify the task inputs
subRect = [raster.ncolumns / 4, raster.nrows / 4, $
  raster.ncolumns * 3 / 4, raster.nrows * 3 / 4]
task.input_raster = raster
task.sub_rect = subRect

; run the task and verify that it executes without error
(it.expects(task)).toExecuteENVITask
```


## Keywords

### _expect_failure {#kw-_expect_failure}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=Boolean" />

If the test fails for some reason, set this to
force passing because we expected failure. This
keyword is for internal use only.

