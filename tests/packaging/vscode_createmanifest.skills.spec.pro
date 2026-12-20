compile_opt idl2

f = IDLTestFramework()

  nl = string(10b)

  ; package that declares the skill folders we pass in
  package = json_serialize(orderedhash('name', 'SkillPkg', 'declarations', orderedhash('agent_skills', list('src/my-skill'))))

  s = f.suite('vscode_createManifest agent skills')

    it = s.test('only adds the Agent Skill tag for skills without tags')
      skill = '---' + nl + 'name: my-skill' + nl + 'description: Does things' + nl + '---' + nl + 'Body'
      m = pkgtest_createManifest(hash('idlpackage.json', package, 'src/my-skill/SKILL.md', skill), dir = dir)
      meta = m['metadata']
      skills = meta['agent_skills']
      (it.expects(m['tags'])).toEqual, ['Agent Skill']
      (it.expects(skills['my-skill'])).toEqual, skill
      pkgtest_cleanup, dir

    it = s.test('adds the ENVI Skill tag for skills tagged ENVI')
      skill = '---' + nl + 'name: my-skill' + nl + 'metadata:' + nl + '  tags: ENVI' + nl + '---' + nl + 'Body'
      m = pkgtest_createManifest(hash('idlpackage.json', package, 'src/my-skill/SKILL.md', skill), dir = dir)
      (it.expects(m['tags'])).toEqual, ['ENVI Skill', 'Agent Skill']
      pkgtest_cleanup, dir

    it = s.test('adds the SAR Skill tag for skills tagged SAR')
      skill = '---' + nl + 'name: my-skill' + nl + 'metadata:' + nl + '  tags: SAR' + nl + '---' + nl + 'Body'
      m = pkgtest_createManifest(hash('idlpackage.json', package, 'src/my-skill/SKILL.md', skill), dir = dir)
      (it.expects(m['tags'])).toEqual, ['SAR Skill', 'Agent Skill']
      pkgtest_cleanup, dir

    it = s.test('adds both tags for comma-separated tags without regard to case or quotes')
      skill = '---' + nl + 'name: my-skill' + nl + 'metadata:' + nl + '  tags: "sar, Envi, other"' + nl + '---' + nl + 'Body'
      m = pkgtest_createManifest(hash('idlpackage.json', package, 'src/my-skill/SKILL.md', skill), dir = dir)
      (it.expects(m['tags'])).toContainAll, ['ENVI Skill', 'SAR Skill', 'Agent Skill']
      (it.expects(m['tags'])).toHaveLength, 3
      pkgtest_cleanup, dir

    it = s.test('does not add ENVI or SAR tags for other tags')
      skill = '---' + nl + 'name: my-skill' + nl + 'metadata:' + nl + '  tags: general, enviro' + nl + '---' + nl + 'Body'
      m = pkgtest_createManifest(hash('idlpackage.json', package, 'src/my-skill/SKILL.md', skill), dir = dir)
      (it.expects(m['tags'])).toEqual, ['Agent Skill']
      pkgtest_cleanup, dir

    it = s.test('does not duplicate tags with multiple skills')
      twoSkills = json_serialize(orderedhash('name', 'SkillPkg', 'declarations', orderedhash('agent_skills', list('src/skill-a', 'src/skill-b'))))
      files = hash('idlpackage.json', twoSkills, $
        'src/skill-a/SKILL.md', '---' + nl + 'name: skill-a' + nl + 'metadata:' + nl + '  tags: ENVI' + nl + '---', $
        'src/skill-b/SKILL.md', '---' + nl + 'name: skill-b' + nl + 'metadata:' + nl + '  tags: ENVI' + nl + '---')
      m = pkgtest_createManifest(files, dir = dir)
      meta = m['metadata']
      skills = meta['agent_skills']
      (it.expects(m['tags'])).toEqual, ['ENVI Skill', 'Agent Skill']
      (it.expects(skills)).toHaveKey, 'skill-a'
      (it.expects(skills)).toHaveKey, 'skill-b'
      pkgtest_cleanup, dir

  s = f.suite('vscode_createManifest agent skill errors')

    it = s.test('throws when the skill folder does not exist')
      dir = pkgtest_makeFolder(hash('idlpackage.json', package))
      (it.expects('vscode_createManifest')).toThrowMessage, "Declared skill folder doesn't exist", dir
      pkgtest_cleanup, dir

    it = s.test('throws when the skill folder has no SKILL.md')
      dir = pkgtest_makeFolder(hash('idlpackage.json', package, 'src/my-skill/README.md', 'nope'))
      (it.expects('vscode_createManifest')).toThrowMessage, 'missing a SKILL.md', dir
      pkgtest_cleanup, dir

    it = s.test('throws when the skill has no name')
      skill = '---' + nl + 'description: No name' + nl + '---'
      dir = pkgtest_makeFolder(hash('idlpackage.json', package, 'src/my-skill/SKILL.md', skill))
      (it.expects('vscode_createManifest')).toThrowMessage, 'missing a "name"', dir
      pkgtest_cleanup, dir

    it = s.test('throws when the skill name does not match the folder')
      skill = '---' + nl + 'name: another-name' + nl + '---'
      dir = pkgtest_makeFolder(hash('idlpackage.json', package, 'src/my-skill/SKILL.md', skill))
      (it.expects('vscode_createManifest')).toThrowMessage, 'does not match', dir
      pkgtest_cleanup, dir

end
