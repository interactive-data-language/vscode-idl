---
prev: false
next: false
outline: deep
---

# idltest_glob()


```idl:no-line-numbers
;+
; :Returns: any
;-
result = idltest_glob(root, include, exclude, $
  count = value)
```

Finds files under a root folder using glob patterns, like the
`include` and `exclude` lists of the `idltest.json` file.

Pattern syntax, matched against the path of each file relative
to `root`:

- `*` matches any number of characters within one folder or file name.
- `?` matches exactly one character within one folder or file name.
- `**` as a whole folder name (`src/**/*.pro`) matches zero or more folders.
- A pattern ending in `/` matches everything below that folder.
- `/` and `\` can both be used as separators in patterns.
- Matching is case-insensitive on Windows and case-sensitive elsewhere.
- Parent folder references (`..`) are not supported.

A file is returned if it matches at least one `include` pattern and
no `exclude` pattern.


## Examples
Find all of the PRO files under `src`, excluding the tests:

```idl
files = idltest_glob(dir, 'src/**/*.pro', '**/*.spec.pro', count = count)
```


## Arguments

### root {#arg-0}

<Badge type="tip" text="required" /><Badge type="info" text="input" /><Badge type="warning" text="type=String" />

Folder that the patterns are relative to.


### include {#arg-1}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=String | Array<String>" />

Patterns for the files to return. Nothing is returned if not specified.


### exclude {#arg-2}

<Badge type="info" text="optional" /><Badge type="info" text="input" /><Badge type="warning" text="type=String | Array<String>" />

Patterns for the files to remove from the results.


## Keywords

### count {#kw-count}

<Badge type="info" text="optional" /><Badge type="info" text="output" /><Badge type="warning" text="type=Long" />

Set to a named variable to retrieve the number of files returned.

