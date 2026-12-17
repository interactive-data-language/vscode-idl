compile_opt idl2

; spec files are deleted from the build output
f = IDLTestFramework()
  s = f.suite('not copied')
    it = s.test('never runs')
      (it.expects(1)).toBeTrue
end
