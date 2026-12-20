;+
; Copyright (c) 2026 NV5 Geospatial Software, Inc.
;-

compile_opt idl2, hidden

; get this directory
thisDir = file_dirname(routine_filepath())

; example test dir next to this file
testDir = thisDir + path_sep() + 'example'

; specify our output test results file
results = testDir + path_sep() + 'idltest.log'
file_delete, results, /allow_nonexistent, /quiet

; lets test this!
f = IDLTestFramework()

  ; create a new suite of tests
  suite = f.suite('Test suite for the IDLTestRunner test runner')

    ; create a new test for our suite
    it = suite.test('makes sure that we can run our tests with IDLTestRunner directly')

      ; create the runner and run our tests
      r = IDLTestRunner(testDir)
      passed = r.runTests()
      r.generateTestSummary, results

      (it.expects(passed)).toBeTrue

      ; verify our output file exists
      (it.expects(1)).toEqual, file_test(results)

    it = suite.test('reports the result of each test file')
      r = IDLTestRunner(testDir)
      !null = r.runTests()
      fileResults = r.results
      (it.expects(n_elements(fileResults))).toEqual, 1
      result = (fileResults.values())[0]
      (it.expects(result.status)).toEqual, 'passed'
      (it.expects(result.nTests gt 0)).toBeTrue
      (it.expects(result.nFailed)).toEqual, 0
      (it.expects(result.duration gt 0)).toBeTrue

    it = suite.test('runs a single file with RunFile')
      r = IDLTestRunner(testDir)
      result = r.runFile(testDir + path_sep() + 'example.spec.pro')
      (it.expects(result.status)).toEqual, 'passed'
      (it.expects(r.passed)).toBeTrue

    it = suite.test('reports a missing file as an error instead of stopping')
      r = IDLTestRunner(testDir)
      result = r.runFile(testDir + path_sep() + 'missing.spec.pro')
      (it.expects(result.status)).toEqual, 'error'
      (it.expects(result.message)).toContainString, 'does not exist'
      (it.expects(r.passed)).toBeFalse

    it = suite.test('filters the files to run')
      r = IDLTestRunner(testDir)
      passed = r.runTests(filter = 'example')
      (it.expects(n_elements(r.results))).toEqual, 1

      ; a filter that matches nothing is an error
      catch, err
      if (err ne 0) then begin
        catch, /cancel
        filterError = !error_state.msg
      endif else begin
        !null = r.runTests(filter = 'no_such_test_file')
      endelse
      catch, /cancel
      (it.expects(filterError)).toContainString, 'No test files match'

    it = suite.test('accepts source files for code coverage that exist')
      sourceFile = thisDir + path_sep() + 'addition.pro'
      r = IDLTestRunner(testDir, test_source = [sourceFile])
      (it.expects(r.testSource.count())).toEqual, 1
      (it.expects(r.testSource[0])).toEqual, sourceFile

    it = suite.test('reports source files that do not exist instead of ignoring them')
      sourceFile = thisDir + path_sep() + 'addition.pro'
      missingFile = thisDir + path_sep() + 'missing_source.pro'

      ; a missing file is an error, even when mixed with valid files
      foreach sourceFiles, list([missingFile], [sourceFile, missingFile]) do begin
        sourceError = ''
        catch, err
        if (err ne 0) then begin
          catch, /cancel
          sourceError = !error_state.msg
        endif else begin
          r = IDLTestRunner(testDir, test_source = sourceFiles)
        endelse
        catch, /cancel
        (it.expects(sourceError)).toContainString, 'some are not valid files on disk'
      endforeach

    it = suite.test('skips matching OS filters before setup and runs other architectures')
      tmpDir = filepath('idltest_filter_' + strtrim(long64(systime(/seconds) * 1000), 2), /tmp)
      file_mkdir, tmpDir
      osFile = tmpDir + path_sep() + 'os.spec.pro'
      pairFile = tmpDir + path_sep() + 'pair.spec.pro'
      runFile = tmpDir + path_sep() + 'run.spec.pro'
      stopIfRun = ['message, "should not run setup"', 'end']
      idltest_write_file, osFile, ['compile_opt idl2', 'f = IDLTestFramework(os_filter = !version.os)', stopIfRun]
      idltest_write_file, pairFile, ['compile_opt idl2', $
        'f = IDLTestFramework(os_filter = ["other", strupcase(!version.os + ":" + !version.arch)])', stopIfRun]
      idltest_write_file, runFile, ['compile_opt idl2', $
        'f = IDLTestFramework(os_filter = [!version.os + ":other", "other:" + !version.arch])', $
        's = f.suite("suite")', 't = s.test("runs")', '(t.expects(1)).toEqual, 1', 'end']

      r = IDLTestRunner(tmpDir)
      (it.expects(r.runTests())).toBeTrue
      foreach file, [osFile, pairFile] do begin
        result = r.results[file]
        (it.expects(result.status)).toEqual, 'skipped'
        (it.expects(result.message)).toEqual, 'Skipped test based on OS filter'
        (it.expects(result.nTests)).toEqual, 0
      endforeach
      (it.expects(r.results[runFile].status)).toEqual, 'passed'
      (it.expects(r.testStats['nTests'])).toEqual, 1
      xmlFile = tmpDir + path_sep() + 'report.xml'
      r.writeReport, xmlFile
      xml = strjoin(idltest_read_file(xmlFile), string(10b))
      (it.expects(xml)).toContainString, 'skipped="2"'
      (it.expects(xml)).toContainString, '<skipped message="Skipped test based on OS filter"/>'
      file_delete, tmpDir, /recursive, /quiet

    it = suite.test('writes JSON and JUnit reports')
      r = IDLTestRunner(testDir)
      !null = r.runTests()
      jsonFile = testDir + path_sep() + 'tmp_report.json'
      xmlFile = testDir + path_sep() + 'tmp_report.xml'
      r.writeReport, jsonFile
      r.writeReport, xmlFile

      report = json_parse(jsonFile)
      (it.expects(report['files', 0, 'file'])).toEqual, 'example.spec.pro'
      (it.expects(report['summary', 'nFailed'])).toEqual, 0

      xml = strjoin(idltest_read_file(xmlFile), string(10b))
      (it.expects(xml)).toContainString, '<testcase classname="IDLTestRunner" name="example.spec.pro"'
      (it.expects(xml)).toContainString, 'failures="0" errors="0"'
      file_delete, jsonFile, xmlFile, /allow_nonexistent, /quiet

    it = suite.test('writes the summary to idltest.log in the test directory by default')
      defaultLog = testDir + path_sep() + 'idltest.log'
      file_delete, defaultLog, /allow_nonexistent, /quiet
      r = IDLTestRunner(testDir)
      !null = r.runTests()
      r.generateTestSummary
      (it.expects(file_test(defaultLog))).toEqual, 1
      (it.expects(strjoin(idltest_read_file(defaultLog), string(10b)))).toContainString, 'Test summary for'

    it = suite.test('uses the directory of the calling file when no directory is given')
      r = IDLTestRunner()
      (it.expects(r.dir)).toEqual, thisDir

    it = suite.test('only keeps the log of a spec that fails or cannot run')
      tmpDir = filepath('idltest_runner_logs_' + strtrim(long(systime(/seconds)) mod 1000000l, 2), /tmp)
      file_mkdir, tmpDir
      head = ['compile_opt idl2', 'f = IDLTestFramework(/no_routines)', 'r = f.suite("suite")', 'it = r.test("test")']
      passFile = tmpDir + path_sep() + 'pass.spec.pro'
      failFile = tmpDir + path_sep() + 'fail.spec.pro'
      errorFile = tmpDir + path_sep() + 'error.spec.pro'
      idltest_write_file, passFile, [head, '(it.expects(1)).toEqual, 1', 'end']
      idltest_write_file, failFile, [head, '(it.expects(1)).toEqual, 2', 'end']
      idltest_write_file, errorFile, [head, '(it.expects(1)).toEqual, 1', 'message, "boom"', 'end']

      r = IDLTestRunner(tmpDir)
      (it.expects((r.runFile(passFile)).status)).toEqual, 'passed'
      (it.expects((r.runFile(failFile)).status)).toEqual, 'failed'
      (it.expects((r.runFile(errorFile)).status)).toEqual, 'error'

      (it.expects(file_test(passFile + '.log'))).toEqual, 0
      (it.expects(file_test(failFile + '.log'))).toEqual, 1
      (it.expects(file_test(errorFile + '.log'))).toEqual, 1
      (it.expects(strjoin(idltest_read_file(failFile + '.log'), string(10b)))).toContainString, 'FAILED'
      (it.expects(strjoin(idltest_read_file(errorFile + '.log'), string(10b)))).toContainString, 'boom'
      file_delete, tmpDir, /recursive, /allow_nonexistent, /quiet

end
