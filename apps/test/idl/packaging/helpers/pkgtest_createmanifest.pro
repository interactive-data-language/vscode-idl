;+
; :Description:
;   Creates a temporary package from a set of files, builds its manifest,
;   and returns the parsed manifest (without the random `uid`)
;
; :Returns: OrderedHash<any>
;
; :Arguments:
;   files: in, required, Hash<String>
;     Files for the package, see `pkgtest_makeFolder`
;
; :Keywords:
;   dir: out, optional, String
;     Package folder, which you must clean up with `pkgtest_cleanup`
;
;-
function pkgtest_createManifest, files, dir = dir
  compile_opt idl2, hidden
  on_error, 2

  dir = pkgtest_makeFolder(files)
  vscode_createManifest, dir

  return, pkgtest_readManifest(dir + path_sep() + 'manifest.json')
end
