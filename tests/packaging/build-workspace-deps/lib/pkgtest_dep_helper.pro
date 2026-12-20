;+
; :Description:
;   Dependency that lives outside of the source folder
;
;-
function pkgtest_dep_helper, x
  compile_opt idl2, hidden

  return, pkgtest_dep_nested(x) + 1
end
