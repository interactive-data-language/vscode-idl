compile_opt idl2

f = IDLTestFramework()

  s = f.suite('vscode_createManifest fixtures')

    ; each fixture has a committed manifest that we expect to reproduce
    fixtures = ['agent-instructions', 'agent-skills', 'envi-modeler-workflows', 'envi-tasks', 'idl-tasks']

    foreach fixture, fixtures do begin
      it = s.test('creates the expected manifest for ' + fixture)
        dir = pkgtest_copyFixture(fixture)
        expected = pkgtest_readManifest(dir + path_sep() + 'manifest.json')
        manifestUri = dir + path_sep() + 'created.json'

        (it.expects('vscode_createManifest')).toRunProcedure, dir, output_manifest_uri = manifestUri

        actual = pkgtest_readManifest(manifestUri, uid = uid)
        ; toEqual is shallow, so compare the serialized manifests
        (it.expects(json_serialize(actual))).toEqual, json_serialize(expected)
        (it.expects(uid)).toMatchRegex, '^[0-9a-f]{32}$'
        (it.expects(actual['type'])).toEqual, 'IPM'

        pkgtest_cleanup, dir
    endforeach

end
