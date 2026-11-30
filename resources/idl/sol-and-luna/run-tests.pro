compile_opt idl2, hidden

; reset path since code exists in VS Code too
path = `+${routine_dir()}${path_sep(/search_path)}<IDL_DEFAULT>`
pref_set, 'idl_path', path, /commit
path_cache, /rebuild

;+ create test class - next to idltest.json
s = sol()

; run all tests
status = s.runTests()

; write summary to disk
s.generateTestSummary

end
