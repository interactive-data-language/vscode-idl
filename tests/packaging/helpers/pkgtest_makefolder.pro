;+
; :Description:
;   Creates a new temporary folder with the specified files. Use
;   `pkgtest_cleanup` when finished.
;
; :Returns: String
;   Fully-qualified path to the new folder
;
; :Arguments:
;   files: in, required, Hash<String>
;     Keys are file paths relative to the new folder (forward slashes) and
;     values are the contents of the file.
;
;-
function pkgtest_makeFolder, files
  compile_opt idl2, hidden
  on_error, 2

  ; unique parent so the folder name is stable
  parent = filepath('pkgtest_' + string(randomu(!null, /ulong), format = '(z8.8)'), /tmp)
  dir = parent + path_sep() + 'package'
  file_mkdir, dir

  foreach key, files.keys() do begin
    file = dir + path_sep() + key.replace('/', path_sep())
    file_mkdir, file_dirname(file)

    openw, lun, file, /get_lun
    printf, lun, files[key]
    free_lun, lun
  endforeach

  return, dir
end
