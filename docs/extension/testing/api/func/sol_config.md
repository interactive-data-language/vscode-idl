---
prev: false
next: false
outline: deep
---

# sol_config()

```idl:no-line-numbers
;+
; :Returns: sol_config
;-
result = sol_config(file)
```

Init method that loads the configuration file.

## Arguments

### file {#arg-0}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=String" />

Path to an `idltest.json` file. If the file does not exist, the
default options are used. The file is never created or modified.
