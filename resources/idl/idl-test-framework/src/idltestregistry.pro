;+
; Copyright (c) 2026 NV5 Geospatial Software, Inc.
;-

;+
; :Private:
;
; :Description:
;   Keeps track of the `IDLTestFramework` objects that are created in an IDL session so
;   that `IDLTestRunner` can ask a child process for its test results instead of
;   searching the test file for variable names.
;
;   Supported actions:
;
;   - `add`: registers an `IDLTestFramework` object. Called by `idltestframework::Init`.
;   - `reset`: forgets all registered objects.
;   - `skip`: records why the file was skipped.
;   - `skipReason`: returns the skip reason, or an empty string.
;   - `count`: returns the number of registered objects.
;   - `results`: generates the test summary of any object that has not
;     generated one and returns the results of all objects as a JSON string.
;   - `summarize`: for a file that could not be run, marks every object that has not
;     generated a summary as failed and generates it so that its log is kept.
;
; :Returns: any
;
; :Arguments:
;   action: in, required, String
;     One of `add`, `reset`, `skip`, `skipReason`, `count`, `results`, or `summarize`.
;   obj: in, optional, any
;     The object to register when the action is `add`, or the error message
;     when the action is `summarize`.
;
;-
function IDLTestRegistry, action, obj
  compile_opt idl2, hidden
  common idltestregistry_block, registry, skipReason

  if ~isa(registry, 'list') then registry = list()

  case strlowcase(action) of
    'add': begin
      registry.add, obj
      return, n_elements(registry)
    end

    'reset': begin
      registry.remove, /all
      skipReason = ''
      return, 0l
    end

    'skip': begin
      if (registry.length gt 0) then message, 'OS_FILTER must be applied before any tests run'
      skipReason = obj
      return, 0l
    end

    'skipreason': return, n_elements(skipReason) ? skipReason : ''

    'count': return, n_elements(registry)

    'summarize': begin
      foreach item, registry do begin
        if ~item.generatedSummary then item._failedToRun, obj
      endforeach
      return, 0l
    end

    'results': begin
      output = list()
      foreach item, registry do begin
        if ~item.generatedSummary then item.generateTestSummary
        output.add, orderedhash( $
          'file', item.file, $
          'nTests', item.nTests, $
          'nFailed', item.nFailed, $
          'passed', item.getStatus() ? 1 : 0, $
          'coverage', item.coverage, $
          'failures', item.failures, $
          'failureMessages', item.failureMessages)
      endforeach
      return, json_serialize(output)
    end

    else: message, 'Unknown idltestregistry action: ' + action
  endcase
end
