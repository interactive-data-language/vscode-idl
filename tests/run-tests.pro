compile_opt idl2

; folder with this file, which has idltest.json
thisDir = routine_dir()

; root of the repository
repoDir = file_dirname(thisDir)

; ; put the IDL code in this repo and our test helpers on the path
; newPath = strjoin([ $
; '+' + strjoin([repoDir, 'resources', 'idl'], path_sep()), $
; '+' + strjoin([thisDir]), $
; '<IDL_DEFAULT>' $
; ], path_sep(/search_path))
; pref_set, 'IDL_PATH', newPath, /commit
; path_cache, /rebuild

; code that we check for coverage, globs in idltest.json can't leave this folder
source1 = file_search(strjoin([repoDir, 'resources', 'idl', 'vscode', 'packaging'], path_sep()), '*.pro', count = nSource1)
source2 = file_search(strjoin([repoDir, 'resources', 'idl', 'idl-test-framework'], path_sep()), '*.pro', count = nSource2)

; validate source
if (nSource1 eq 0 || nSource2 eq 0) then message, 'Unable to find test files'

r = IDLTestRunner(thisDir, test_source = [source1, source2], /debug)
status = r.runTests()
r.generateTestSummary
end
