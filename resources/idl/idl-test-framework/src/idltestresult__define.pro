;+
; Copyright (c) 2026 NV5 Geospatial Software, Inc.
;-

;+
; :Private:
;
; :Description:
;   Result of running one test file with `IDLTestRunner`. Properties can be read
;   with dot notation, for example `result.status`.;
;
; :Returns: IDLTestResult
;
; :Arguments:
;   file: in, required, String
;     Fully-qualified path of the test file.
;
;-
function IDLTestResult::Init, file
  compile_opt idl2, hidden
  self.file = file
  self.status = 'passed'
  self.passed = 1b
  self.failures = list()
  return, 1
end

;+
; :Private:
;
; :Description:
;   Converts the result into a hash that can be serialized.
;
; :Returns: OrderedHash<any>
;
;-
function IDLTestResult::ToHash
  compile_opt idl2, hidden
  return, orderedhash( $
    'file', self.file, $
    'status', self.status, $
    'passed', self.passed ? 1 : 0, $
    'nTests', self.nTests, $
    'nFailed', self.nFailed, $
    'nPassed', self.nTests - self.nFailed, $
    'duration', self.duration, $
    'message', self.message, $
    'location', self.location, $
    'failures', self.failures)
end

;+
; :Private:
;
; :IDLTestResult:
;   duration: Double
;     Seconds it took to run the file.
;   failures: List<OrderedHash<String>>
;     One item for each failed expectation, with the keys message and
;     location (the file and line number).
;   file: String
;     Fully-qualified path of the test file.
;   location: String
;     File and line number (`file:line`) where a runtime error happened, if known.
;   message: String
;     Error message or reason the file was skipped.
;   nFailed: Long
;     Number of tests that failed.
;   nTests: Long
;     Number of tests that were run.
;   passed: Byte
;     1 if the status is `passed` or `skipped`, otherwise 0.
;   status: String
;     `skipped` if filtered out, `passed` if all tests passed, `failed` if a test failed, or `error` if the
;     file could not be compiled or run to completion.
;
;-
pro IDLTestResult__define
  compile_opt idl2, hidden
  ; idl-disable-next-line unused-var
  struct = {IDLTestResult, $
    inherits IDLTestBase, $
    file: '', $
    status: '', $
    passed: 0b, $
    nTests: 0l, $
    nFailed: 0l, $
    duration: 0d, $
    failures: list(), $
    message: '', $
    location: '' $
    }
end
