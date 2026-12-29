;+
; :Description:
;   Uses a dependency which is outside of the source folder
;
;-
pro pkgtest_build_deps
  compile_opt idl2, hidden

  ; library routine, should be skipped
  print, file_basename('a/b.txt')

  ; user routine, should be included along with its own dependency
  print, pkgtest_dep_helper(1)
end
