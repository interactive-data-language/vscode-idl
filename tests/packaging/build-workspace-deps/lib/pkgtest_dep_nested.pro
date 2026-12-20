;+
; :Description:
;   Dependency of a dependency
;
;-
function pkgtest_dep_nested, x
  compile_opt idl2, hidden

  return, x * 2
end
