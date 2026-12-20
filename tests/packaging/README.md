# Packaging tests

Tests for `vscode_buildWorkspace` and `vscode_createManifest` (`resources/idl/vscode/packaging`), written as IDL Test Framework specs.

- `*.spec.pro`: specs
- `helpers/`: shared test routines (`pkgtest_*`)
- `build-workspace-*`: workspaces used by the build tests
- other folders: fixtures (with a `manifest.json`) used by the manifest tests. `uid` is ignored when comparing manifests.

Fixtures are copied to a temporary folder before use, so tests never modify them.

## Run

```
idl -e ".run run-tests.pro"
```

`run-tests.pro` temporarily sets `IDL_PATH` to include `resources/idl` and restores it when finished.
