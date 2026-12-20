;+
; Copyright (c) 2026 NV5 Geospatial Software, Inc.
;-

compile_opt idl2, hidden

f = IDLTestFramework()

  suite = f.suite('toBeAValidObject')

    it = suite.test('passes for a valid object')
      p = plot(/test, /buffer)
      (it.expects(p)).toBeAValidObject

end
