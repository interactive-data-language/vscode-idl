;+
; Copyright (c) 2026 NV5 Geospatial Software, Inc.
;-

;+
; :Description:
;   Definition for the IDLTest object. The object should
;   not be created directly and, instead, should be generated
;   from the IDLTestSuite object.
;
;   Here is an example of object creation:
;
;       ;create our tester
;       f = IDLTestframework()
;
;         ;create a parent suite
;         s = f.suite('Test suite that verifies')
;
;           ;create a test
;           it = s.test('our functionality works')
;
;   See ![FILE](./../README.md) for more details.
;
;
; :Author: Zachary Norman - GitHub: [znorman-harris](https://github.com/znorman-harris)
;-

;+
; :Description:
;   This method generates a new expectation for a test to pass
;   or fail.
;
; :Returns: IDLTestExpectation
;
; :Arguments:
;   value: in, optional, any
;     Specify any value for the test expectation if needed. Some
;     tests do not require a value to be present for validation.
;
;-
function IDLTest::expects, value
  compile_opt idl2, hidden
  if ~self.debug then on_error, 2

  ; make new expectations
  new = IDLTestExpectation(self, value, debug = self.debug, quiet = self.quiet, verbose = self.verbose, logfile = self.logFile, file = self.file)

  ; increment number of expectations
  self.expectations.add, new

  ; create a new expectation and return
  return, new
end

;+
; :Private:
;
; :Description:
;   Simple method that sets failure and passes information
;   up to our parent object.
;
;-
pro IDLTest::_failed
  compile_opt idl2, hidden
  if ~self.debug then on_error, 2

  ; alert parent
  self.parent_suite._failed

  ; update self
  self.passed = 0
end

;+
; :Private:
;
; :Description:
;   Method that gathers information about the tests that
;   this object's children ran.
;
; :Returns: List<String>
;
; :Keywords:
;   fancy: in, optional, Boolean
;     Set this to generate fancy output for the log file or
;     IDL Console in the workbench.
;   nfailed: out, optional, Number
;     Contains the number of tests that failed in our
;     children.
;   ntests: out, optional, Number
;     Contains the number of tests that we executed in our
;     children.
;
;-
function IDLTest::_generateSummary, fancy = fancy, ntests = nTests, nfailed = nfailed
  compile_opt idl2, hidden

  ; init list to hold our strings
  strings = list()
  strings.add, self.parent_suite.framework._generateFancyString(self.description, self.passed, fancy = fancy)

  ; each test counts once, and fails if any expectation failed
  nTests = 1
  nfailed = self.passed ? 0 : 1

  ; process each child and get our strings
  foreach expectation, self.expectations do begin
    strings.add, expectation._generateSummary(fancy = fancy), /extract
  endforeach

  ; return the strings
  return, strings
end

;+
; :Description:
;   Init method for the IDL package test suite tests. Should only
;   be called from an `IDLTestSuite` object an not on it's own.
;
; :Returns: IDLTest
;
; :Arguments:
;   parent_suite: in, required, IDLTestSuite
;     Specify the parent object.
;   description: in, required, String
;     Specify the string description for the suite of tests.
;
; :Keywords:
;   _ref_extra: in, optional, any
;     Specify the keywords VERBOSE, DEBUG, or QUIET on init
;     and the corresponding object properties will be set
;     and carry through to child objects.
;
; :Examples:
;   Create tests from a suite with `suite.test`, then create expectations
;   from the test with `test.expects`. Each expectation checks one value:
;
;   ```idl
;   f = IDLTestframework()
;   suite = f.suite('my_routine')
;
;     ; create the test
;     it = suite.test('returns the sum of two numbers')
;
;       ; add expectations - pass the value to check to expects()
;       (it.expects(my_routine(1, 2))).toEqual, 3
;       (it.expects(my_routine(1, 2)))._not_.toBeNull
;   ```
;
;-
function IDLTest::init, parent_suite, description, _ref_extra = extra
  compile_opt idl2, hidden

  ; set all extra properties that may have been passed in
  self.setProperty, _extra = extra
  if ~self.debug then on_error, 2

  ; validate input
  idltest_validate, $
    hash('parent_suite', ['required', 'IDLTestSuite'], 'description', ['required', 'string']), $
    called_from = 'IDLTestSuite::test'

  self.parent_suite = parent_suite
  self.description = self.parent_suite._getIndentation(/is_test) + strtrim(description, 2)
  self.is_workbench = parent_suite.is_workbench
  self.platform = parent_suite.platform

  ; init counter
  self.expectations = list()
  self.lastTime = systime(/seconds)

  ; print our description
  self._print, self.description, /detail, logfile = self.logFile

  ; assume we passed
  self.passed = 1

  return, 1
end

;+
; :Private:
;
; :Description:
;   Returns the seconds since the test started or since this method was
;   last called, and starts timing again. This is the time that an
;   expectation takes, including any setup in the test before it.
;
; :Returns: Double
;
;-
function IDLTest::_lap
  compile_opt idl2, hidden

  now = systime(/seconds)
  elapsed = now - self.lastTime
  self.lastTime = now
  return, elapsed
end

;+
; :Private:
;
; :Description:
;   Prints the heading of this test, and the headings above it, to the console
;   when they have not been shown yet. This gives a failure its context when
;   the passing tests are not printed. Headings are already in the log.
;
;-
pro IDLTest::_showHeading
  compile_opt idl2, hidden
  if ~self.debug then on_error, 2

  if self.shown then return
  self.shown = 1b

  self.parent_suite._showHeading
  self._print, self.description, /space_before, /console_only
end

;+
; :Private:
;
; :Description:
;   Simple method that sets passed and passes information
;   up to our parent object.
;
;-
pro IDLTest::_passed
  compile_opt idl2, hidden
  if ~self.debug then on_error, 2

  ; alert parent
  self.parent_suite._passed

  ; update self
  self.passed = 1
end

;+
; :Private:
;
; :Description:
;   Object definition for the IDLTest object.
;
;-

;+
; :IDLTest:
;   description: String
;     Test description.
;   expectations: List<IDLTestExpectation>
;     Expectations that belong to this test.
;   file: String
;     File that the test was called from.
;   is_workbench: Long
;     Flag for whether we are running in the workbench.
;   lastTime: Double
;     Time in seconds when the last expectation finished.
;   logFile: String
;     File that results are logged to.
;   parent_suite: IDLTestSuite
;     Parent suite.
;   passed: Long
;     Flag for whether the test passed.
;   platform: String
;     Platform that we are running on.
;   shown: Byte
;     Flag for whether the heading was printed to the console after a failure.
;
;-
pro IDLTest__define
  compile_opt idl2, hidden
  struct = {IDLTest, $
    inherits IDLTestBase, $
    is_workbench: 0l, $ ; are we in the workbench
    platform: '', $ ; what platform are we on?
    file: '', $ ; where were we called from
    logFile: '', $ ; where do we log
    description: '', $ ; test description
    expectations: list(), $ ; track our expectations we have
    lastTime: 0d, $ ; when the last expectation finished
    shown: 0b, $ ; was the heading printed to the console after a failure
    parent_suite: obj_new(), $ ; parent
    passed: 0l $ ; flag if passed or not
    }
end
