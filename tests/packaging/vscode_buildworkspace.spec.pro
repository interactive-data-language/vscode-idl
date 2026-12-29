compile_opt idl2

f = IDLTestFramework()

  s = f.suite('vscode_buildWorkspace errors')

    it = s.test('throws when the workspace folder does not exist')
      (it.expects('vscode_buildWorkspace')).toThrowMessage, 'Workspace specified', filepath('pkgtest_does_not_exist', /tmp)

    it = s.test('throws when the workspace has no src folder')
      dir = pkgtest_makeFolder(hash('README.md', 'no source'))
      (it.expects('vscode_buildWorkspace')).toThrowMessage, 'Workspace does not include', dir
      pkgtest_cleanup, dir

    it = s.test('throws when only spec files are found')
      dir = pkgtest_makeFolder(hash('src/only.spec.pro', 'end'))
      (it.expects('vscode_buildWorkspace')).toThrowMessage, 'No PRO code found', dir
      pkgtest_cleanup, dir

  ; one build is shared by the tests that check the output
  dir = pkgtest_copyFixture('build-workspace-basic')
  out = dir + path_sep() + 'dist'
  staleFile = out + path_sep() + 'stale.txt'
  file_mkdir, out
  openw, lun, staleFile, /get_lun
  printf, lun, 'left over from a previous build'
  free_lun, lun
  vscode_buildWorkspace, dir, output_directory = outputDirectory

  s = f.suite('vscode_buildWorkspace output')

    it = s.test('returns the default output folder')
      (it.expects(outputDirectory)).toEqual, out

    it = s.test('deletes and recreates the output folder')
      (it.expects(staleFile))._not_.toBeFile

    it = s.test('copies non-code files and package files')
      (it.expects(out + path_sep() + 'README.md')).toBeFile
      (it.expects(out + path_sep() + 'idlpackage.json')).toBeFile
      (it.expects(strjoin([out, 'src', 'example.task'], path_sep()))).toBeFile
      (it.expects(strjoin([out, 'src', 'data', 'notes.txt'], path_sep()))).toBeFile

    it = s.test('compiles PRO files to SAVE files and removes the source')
      sav = strjoin([out, 'src', 'pkgtest_build_basic.sav'], path_sep())
      (it.expects(sav)).toBeFile
      (it.expects((file_info(sav)).size)).toBeGreaterThan, 0
      !null = file_search(out, '*.pro*', count = nPro)
      (it.expects(nPro)).toEqual, 0

    it = s.test('does not change the workspace')
      (it.expects(strjoin([dir, 'src', 'pkgtest_build_basic.pro'], path_sep()))).toBeFile
      (it.expects(strjoin([dir, 'src', 'pkgtest_build_basic.spec.pro'], path_sep()))).toBeFile

    it = s.test('creates a manifest for the package')
      m = pkgtest_readManifest(out + path_sep() + 'manifest.json')
      meta = m['metadata']
      tasks = meta['idl_tasks']
      (it.expects(m['name'])).toEqual, 'BuildBasicPackage'
      (it.expects(m['tags'])).toEqual, ['IDL Task']
      (it.expects(tasks)).toHaveKey, 'src/example.task'

    it = s.test('does not write unresolved.json when everything resolves')
      (it.expects(out + path_sep() + 'unresolved.json'))._not_.toBeFile

  pkgtest_cleanup, dir

  s = f.suite('vscode_buildWorkspace options')

    it = s.test('writes to destination and keeps existing files with no_delete')
      dir = pkgtest_copyFixture('build-workspace-basic')
      destination = dir + path_sep() + 'custom-output'
      keepFile = destination + path_sep() + 'keep.txt'
      file_mkdir, destination
      openw, lun, keepFile, /get_lun
      printf, lun, 'created before the build'
      free_lun, lun

      vscode_buildWorkspace, dir, destination = destination, /no_delete, output_directory = outputDirectory

      (it.expects(outputDirectory)).toEqual, destination
      (it.expects(keepFile)).toBeFile
      (it.expects(strjoin([destination, 'src', 'pkgtest_build_basic.sav'], path_sep()))).toBeFile
      (it.expects(dir + path_sep() + 'dist'))._not_.toBeDirectory
      pkgtest_cleanup, dir

  s = f.suite('vscode_buildWorkspace dependencies')

    it = s.test('saves user dependencies, including nested ones, and skips library routines')
      dir = pkgtest_copyFixture('build-workspace-deps')
      vscode_buildWorkspace, dir, output_directory = out
      deps = out + path_sep() + 'deps'
      (it.expects(deps + path_sep() + 'pkgtest_dep_helper.sav')).toBeFile
      (it.expects(deps + path_sep() + 'pkgtest_dep_nested.sav')).toBeFile
      (it.expects(deps + path_sep() + 'file_basename.sav'))._not_.toBeFile
      (it.expects(out + path_sep() + 'unresolved.json'))._not_.toBeFile
      pkgtest_cleanup, dir

    it = s.test('lists unresolved routines in unresolved.json')
      dir = pkgtest_copyFixture('build-workspace-unresolved')
      vscode_buildWorkspace, dir, output_directory = out
      unresolvedFile = out + path_sep() + 'unresolved.json'
      (it.expects(unresolvedFile)).toBeFile
      names = strlowcase(json_serialize(json_parse(unresolvedFile)))
      (it.expects(names)).toContainString, 'pkgtest_routine_that_is_missing'
      pkgtest_cleanup, dir

    it = s.test('does not write unresolved.json when silent')
      dir = pkgtest_copyFixture('build-workspace-unresolved')
      vscode_buildWorkspace, dir, output_directory = out, /silent
      (it.expects(out + path_sep() + 'unresolved.json'))._not_.toBeFile
      pkgtest_cleanup, dir

  s = f.suite('vscode_buildWorkspace condense_to')

    it = s.test('combines all SAVE files into one file with a description')
      dir = pkgtest_copyFixture('build-workspace-deps')
      vscode_buildWorkspace, dir, output_directory = out, condense_to = 'all.sav', description = 'Condensed code'
      combined = out + path_sep() + 'all.sav'
      (it.expects(combined)).toBeFile
      !null = file_search(out, '*.sav', count = nSave)
      (it.expects(nSave)).toEqual, 1
      (it.expects(out + path_sep() + 'deps'))._not_.toBeDirectory
      (it.expects(out + path_sep() + 'src'))._not_.toBeDirectory
      pkgtest_cleanup, dir

end
