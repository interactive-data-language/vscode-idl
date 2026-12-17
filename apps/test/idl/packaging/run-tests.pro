compile_opt idl2

; folder with this file, which has idltest.json
thisDir = routine_dir()

; root of the repository
repoDir = file_expand_path(strjoin([thisDir, '..', '..', '..', '..'], path_sep()))

; put the IDL code in this repo and our test helpers on the path
newPath = strjoin([ $
  '+' + strjoin([repoDir, 'resources', 'idl'], path_sep()), $
  '+' + strjoin([thisDir, 'helpers']), $
  '<IDL_DEFAULT>' $
  ], path_sep(/search_path))
pref_set, 'IDL_PATH', newPath, /commit
path_cache, /rebuild

; code that we check for coverage, globs in idltest.json can't leave this folder
source = file_search(strjoin([repoDir, 'resources', 'idl', 'vscode', 'packaging'], path_sep()), '*.pro')

r = IDLTestRunner(thisDir, test_source = source)
status = r.runTests()
r.generateTestSummary
end
