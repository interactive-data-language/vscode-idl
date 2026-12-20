;+
; :Description:
;   Deletes a folder created by `pkgtest_copyFixture` and its temporary parent
;
; :Arguments:
;   dir: in, required, String
;     Path returned from `pkgtest_copyFixture`
;
;-
pro pkgtest_cleanup, dir
  compile_opt idl2, hidden
  on_error, 2

  parent = file_dirname(dir)
  parentName = file_basename(parent)

  ; only ever delete folders we created
  if ~parentName.startsWith('pkgtest_') then $
    message, 'Refusing to delete folder not created by tests: ' + dir

  file_delete, parent, /recursive, /allow_nonexistent
end
