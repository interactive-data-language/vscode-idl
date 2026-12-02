;+
; Copyright (c) 2026 NV5 Geospatial Software, Inc.
;-

;+
; :Private:
;
; :Description:
;   Writes string content to disk. The folder for the file is
;   created if needed.
;
; :Arguments:
;   file: in, required, String
;     Filepath to the file that is written.
;   strings: in, required, String | Array<String>
;     Content to write to the file.
;
;-
pro idltest_write_file, file, strings
  compile_opt idl2, hidden
  on_error, 2
  idltest_validate, hash('file', ['string', 'required'], 'strings', ['required'])
  dir = file_dirname(file)
  if ~file_test(dir) then file_mkdir, dir
  openw, lun, file, /get_lun
  printf, lun, strings, /implied_print
  free_lun, lun
end
