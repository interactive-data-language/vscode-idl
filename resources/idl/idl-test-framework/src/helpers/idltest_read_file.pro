;+
; Copyright (c) 2026 NV5 Geospatial Software, Inc.
;-

;+
; :Private:
;
; :Description:
;   Reads a text file from disk.
;
;   If the file is empty, a null string is returned.
;
; :Returns: String | Array<String>
;
; :Arguments:
;   file: in, required, String
;     Filepath to a file on disk to read.
;
; :Examples:
;   Read a file from IDL's installation directory:
;
;   ```idl
;   strings = idltest_read_file(file_which('plot.pro'))
;   ```
;
;-
function idltest_read_file, file
  compile_opt idl2, hidden
  on_error, 2
  idltest_validate, hash('file', ['string', 'required'])
  if ~file_test(file) then message, 'File does not exist, cannot read.'
  nLines = file_lines(file)
  if (nLines eq 0) then return, ''
  strings = strarr(nLines)
  openr, lun, file, /get_lun
  readf, lun, strings
  free_lun, lun
  return, strings
end
