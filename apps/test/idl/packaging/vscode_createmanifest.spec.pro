compile_opt idl2

f = IDLTestFramework()

  s = f.suite('vscode_createManifest')

    it = s.test('uses defaults for optional package properties')
      m = pkgtest_createManifest(hash('idlpackage.json', json_serialize(orderedhash('name', 'MinPkg'))), dir = dir)
      (it.expects(m['type'])).toEqual, 'IPM'
      (it.expects(m['name'])).toEqual, 'MinPkg'
      (it.expects(m['display_name'])).toEqual, 'MinPkg'
      (it.expects(m['version'])).toEqual, '1.0.0'
      (it.expects(m['author'])).toEqual, ''
      (it.expects(m['date'])).toEqual, ''
      (it.expects(m['description'])).toEqual, ''
      (it.expects(m['tags'])).toBeEmpty
      (it.expects(m['metadata'])).toBeEmpty
      pkgtest_cleanup, dir

    it = s.test('passes through package properties and lowercases tags')
      package = orderedhash('name', 'FullPkg', 'display_name', 'Full Package', 'version', '2.3.4', $
        'author', 'Someone', 'date', '2026-01-02', 'description', 'Everything', $
        'tags', list('Custom', 'MIXED'))
      m = pkgtest_createManifest(hash('idlpackage.json', json_serialize(package)), dir = dir)
      (it.expects(m['display_name'])).toEqual, 'Full Package'
      (it.expects(m['version'])).toEqual, '2.3.4'
      (it.expects(m['author'])).toEqual, 'Someone'
      (it.expects(m['date'])).toEqual, '2026-01-02'
      (it.expects(m['description'])).toEqual, 'Everything'
      (it.expects(m['tags'])).toEqual, ['custom', 'mixed']
      pkgtest_cleanup, dir

    it = s.test('writes manifest.json to the package folder by default')
      dir = pkgtest_makeFolder(hash('idlpackage.json', json_serialize(orderedhash('name', 'MinPkg'))))
      (it.expects('vscode_createManifest')).toRunProcedure, dir
      (it.expects(dir + path_sep() + 'manifest.json')).toBeFile
      pkgtest_cleanup, dir

    it = s.test('writes manifest to output_manifest_uri when specified')
      dir = pkgtest_makeFolder(hash('idlpackage.json', json_serialize(orderedhash('name', 'MinPkg'))))
      uri = dir + path_sep() + 'custom.json'
      (it.expects('vscode_createManifest')).toRunProcedure, dir, output_manifest_uri = uri
      (it.expects(uri)).toBeFile
      (it.expects(dir + path_sep() + 'manifest.json'))._not_.toBeFile
      pkgtest_cleanup, dir

    it = s.test('generates a different uid every time')
      dir = pkgtest_makeFolder(hash('idlpackage.json', json_serialize(orderedhash('name', 'MinPkg'))))
      vscode_createManifest, dir
      !null = pkgtest_readManifest(dir + path_sep() + 'manifest.json', uid = uid1)
      vscode_createManifest, dir
      !null = pkgtest_readManifest(dir + path_sep() + 'manifest.json', uid = uid2)
      (it.expects(uid1)).toMatchRegex, '^[0-9a-f]{32}$'
      (it.expects(uid1))._not_.toEqual, uid2
      pkgtest_cleanup, dir

    it = s.test('throws without idlpackage.json')
      dir = pkgtest_makeFolder(hash('readme.md', 'nothing to see'))
      (it.expects('vscode_createManifest')).toThrowMessage, 'No idlpackage.json file', dir
      pkgtest_cleanup, dir

    it = s.test('returns quietly without idlpackage.json when silent')
      dir = pkgtest_makeFolder(hash('readme.md', 'nothing to see'))
      (it.expects('vscode_createManifest')).toRunProcedure, dir, /silent
      (it.expects(dir + path_sep() + 'manifest.json'))._not_.toBeFile
      pkgtest_cleanup, dir

  s = f.suite('vscode_createManifest declarations')

    it = s.test('ignores envi_tool_workflows which are no longer supported')
      package = orderedhash('name', 'OldPkg', 'declarations', orderedhash('envi_tool_workflows', list('src/old.json')))
      m = pkgtest_createManifest(hash('idlpackage.json', json_serialize(package), 'src/old.json', '{}'), dir = dir)
      (it.expects(m['tags'])).toBeEmpty
      (it.expects(m['metadata'])).toBeEmpty
      pkgtest_cleanup, dir

    it = s.test('ignores unknown declarations')
      package = orderedhash('name', 'UnknownPkg', 'declarations', orderedhash('something_else', list('src/a.txt')))
      m = pkgtest_createManifest(hash('idlpackage.json', json_serialize(package), 'src/a.txt', 'a'), dir = dir)
      (it.expects(m['tags'])).toBeEmpty
      (it.expects(m['metadata'])).toBeEmpty
      pkgtest_cleanup, dir

    it = s.test('adds a tag for ENVI Modeler workflows without metadata')
      package = orderedhash('name', 'ModelerPkg', 'declarations', orderedhash('envi_modeler_workflows', list('src/foo.model')))
      m = pkgtest_createManifest(hash('idlpackage.json', json_serialize(package), 'src/foo.model', '{}'), dir = dir)
      (it.expects(m['tags'])).toEqual, ['ENVI Modeler Workflow']
      (it.expects(m['metadata'])).toBeEmpty
      pkgtest_cleanup, dir

    it = s.test('saves task definitions and tags for ENVI and IDL tasks')
      package = orderedhash('name', 'TaskPkg', 'declarations', orderedhash( $
        'envi_tasks', list('src/envi.task'), $
        'idl_tasks', list('src/idl.task')))
      files = hash('idlpackage.json', json_serialize(package), $
        'src/envi.task', json_serialize(orderedhash('name', 'EnviTask')), $
        'src/idl.task', json_serialize(orderedhash('name', 'IdlTask')))
      m = pkgtest_createManifest(files, dir = dir)
      meta = m['metadata']
      enviTasks = meta['envi_tasks']
      idlTasks = meta['idl_tasks']
      enviTask = enviTasks['src/envi.task']
      idlTask = idlTasks['src/idl.task']
      (it.expects(m['tags'])).toEqual, ['ENVI Task', 'IDL Task']
      (it.expects(enviTask['name'])).toEqual, 'EnviTask'
      (it.expects(idlTask['name'])).toEqual, 'IdlTask'
      pkgtest_cleanup, dir

    it = s.test('throws when a declared task file is missing')
      package = orderedhash('name', 'TaskPkg', 'declarations', orderedhash('envi_tasks', list('src/missing.task')))
      dir = pkgtest_makeFolder(hash('idlpackage.json', json_serialize(package)))
      (it.expects('vscode_createManifest')).toThrowMessage, "Declared task file doesn't exist", dir
      pkgtest_cleanup, dir

    it = s.test('expands globs in declared files in sorted order')
      package = orderedhash('name', 'TaskPkg', 'declarations', orderedhash('envi_tasks', list('src/**/*.task')))
      files = hash('idlpackage.json', json_serialize(package), $
        'src/b.task', '{}', $
        'src/nested/a.task', '{}', $
        'src/ignored.txt', 'nope')
      m = pkgtest_createManifest(files, dir = dir)
      meta = m['metadata']
      tasks = meta['envi_tasks']
      (it.expects(tasks.keys())).toContainAll, ['src/b.task', 'src/nested/a.task']
      (it.expects(tasks.count())).toEqual, 2
      pkgtest_cleanup, dir

    it = s.test('throws when a glob does not match any files')
      package = orderedhash('name', 'TaskPkg', 'declarations', orderedhash('envi_tasks', list('src/*.task')))
      dir = pkgtest_makeFolder(hash('idlpackage.json', json_serialize(package), 'src/a.txt', 'a'))
      (it.expects('vscode_createManifest')).toThrowMessage, "Glob pattern didn't match any files", dir
      pkgtest_cleanup, dir

  s = f.suite('vscode_createManifest agent instructions')

    it = s.test('saves instructions by id with a tag')
      package = orderedhash('name', 'InstPkg', 'declarations', orderedhash('agent_instructions', list('src/*.instructions.md')))
      files = hash('idlpackage.json', json_serialize(package), $
        'src/one.instructions.md', '---' + string(10b) + 'id: one' + string(10b) + '---' + string(10b) + 'First', $
        'src/two.instructions.md', '---' + string(10b) + 'id: "two"' + string(10b) + '---' + string(10b) + 'Second')
      m = pkgtest_createManifest(files, dir = dir)
      meta = m['metadata']
      instructions = meta['agent_instructions']
      (it.expects(m['tags'])).toEqual, ['Agent Instructions']
      (it.expects(instructions)).toHaveKey, 'one'
      (it.expects(instructions)).toHaveKey, 'two'
      (it.expects(instructions['one'])).toContainString, 'First'
      pkgtest_cleanup, dir

    it = s.test('throws when an instruction has no id')
      package = orderedhash('name', 'InstPkg', 'declarations', orderedhash('agent_instructions', list('src/one.instructions.md')))
      dir = pkgtest_makeFolder(hash('idlpackage.json', json_serialize(package), 'src/one.instructions.md', 'No frontmatter'))
      (it.expects('vscode_createManifest')).toThrowMessage, 'missing an "id"', dir
      pkgtest_cleanup, dir

    it = s.test('throws when the instruction id does not match the file name')
      package = orderedhash('name', 'InstPkg', 'declarations', orderedhash('agent_instructions', list('src/one.instructions.md')))
      files = hash('idlpackage.json', json_serialize(package), $
        'src/one.instructions.md', '---' + string(10b) + 'id: other' + string(10b) + '---')
      dir = pkgtest_makeFolder(files)
      (it.expects('vscode_createManifest')).toThrowMessage, 'does not match the instruction', dir
      pkgtest_cleanup, dir

  s = f.suite('vscode_createManifest ENVI extensions')

    it = s.test('saves extensions that exist as-is or only as SAVE files')
      package = orderedhash('name', 'ExtPkg', 'declarations', orderedhash('envi_extensions', list('src/ext1.pro', 'src/ext2.pro')))
      files = hash('idlpackage.json', json_serialize(package), $
        'src/ext1.pro', 'pro ext1' + string(10b) + 'end', $
        'src/ext2.sav', 'not really a save file')
      m = pkgtest_createManifest(files, dir = dir)
      meta = m['metadata']
      (it.expects(m['tags'])).toEqual, ['ENVI Extension']
      (it.expects(meta['envi_extension'])).toEqual, ['src/ext1.pro', 'src/ext2.sav']
      pkgtest_cleanup, dir

    it = s.test('throws when an extension is missing')
      package = orderedhash('name', 'ExtPkg', 'declarations', orderedhash('envi_extensions', list('src/missing.pro')))
      dir = pkgtest_makeFolder(hash('idlpackage.json', json_serialize(package)))
      (it.expects('vscode_createManifest')).toThrowMessage, "Declared extension file", dir
      pkgtest_cleanup, dir

end
