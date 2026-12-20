;+
; :Description:
;   Calls a routine that does not exist anywhere
;
;-
pro pkgtest_build_unresolved
  compile_opt idl2, hidden

  pkgtest_routine_that_is_missing
end
