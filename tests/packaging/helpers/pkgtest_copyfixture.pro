;+
; :Description:
;   Copies a fixture package or workspace to a new temporary folder
;   so tests can build in it without changing the fixture
;
; :Returns: String
;   Fully-qualified path to the copy of the fixture
;
; :Arguments:
;   name: in, required, String
;     Name of the folder in `apps/test/idl/packaging` to copy
;
;-
function pkgtest_copyFixture, name
  compile_opt idl2, hidden
  on_error, 2

  ; folder with all fixtures is next to the "helpers" folder
  fixtureRoot = file_dirname(file_dirname(routine_filepath()))
  source = fixtureRoot + path_sep() + name
  if ~file_test(source, /directory) then message, 'Fixture not found: ' + source

  ; unique parent so the folder name still matches the fixture name
  parent = filepath('pkgtest_' + string(randomu(!null, /ulong), format = '(z8.8)'), /tmp)
  file_mkdir, parent

  dest = parent + path_sep() + name
  file_copy, source, dest, /recursive

  return, dest
end
