---
prev: false
next: false
outline: deep
---

# sol_is_workbench()

```idl:no-line-numbers
;+
; :Returns: Boolean
;-
result = sol_is_workbench()
```

Checks if IDL is running from an IDE (IDL for VS Code or the IDL Workbench),
which can open a file at a line number from a `file:line` path.

IDL for VS Code is detected with the `VSCODE_PID` environment variable.
The IDL Workbench is detected by looking for its bundled Java runtime in
the environment variable that IDL uses to find it.

**_TURNED OFF_** emoji issues in text moving around
