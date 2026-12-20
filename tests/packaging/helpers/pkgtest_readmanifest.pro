;+
; :Description:
;   Reads a manifest file and removes the randomly-generated `uid`
;   so manifests can be compared
;
; :Returns: OrderedHash<any>
;
; :Arguments:
;   file: in, required, String
;     Fully-qualified path to a manifest file
;
; :Keywords:
;   uid: out, optional, String
;     The `uid` that was removed from the manifest
;
;-
function pkgtest_readManifest, file, uid = uid
  compile_opt idl2, hidden
  on_error, 2

  manifest = json_parse(file)
  uid = manifest.hasKey('uid') ? manifest['uid'] : !null
  manifest.remove, 'uid'

  return, manifest
end
