# MCP: Skills

Skill registry that loads skills following the [agentskills.io](https://agentskills.io) specification (a folder per skill with a `SKILL.md` file) from folders and analytics repositories, and serves them via MCP.

## Frontmatter

`ParseSkillFrontmatter` reads every field from the [agentskills.io specification](https://agentskills.io/specification):

| Field           | Parsed as                                                                                 |
| --------------- | ----------------------------------------------------------------------------------------- |
| `name`          | string (falls back to the folder name)                                                    |
| `description`   | string                                                                                    |
| `license`       | optional string                                                                           |
| `compatibility` | optional string                                                                           |
| `metadata`      | `metadata` map of strings (scalars are converted to strings), `tags` is parsed separately |
| `allowed-tools` | `allowedTools` string array, split on spaces (a YAML array is also accepted)              |

Skills that don't follow the specification still load. `GetSkillSpecWarnings` finds the problems (missing or invalid `name`/`description`, `name` not matching the folder, length limits, wrong types, unknown fields) and the registry logs them as a warning, once per skill, until they change.

These are available on `ISkill` (`get-skill` and the registry). `BuildSkillMarkdown` can write them.

## Tags

Skills can have tags in `metadata.tags`. The agentskills.io specification only allows strings in `metadata`, so tags are a comma-separated string:

```markdown
---
name: sarscape-change-detection
description: Requires SARscape. Detect changes between two SAR acquisitions.
metadata:
  tags: SAR
---
```

- Use one tag (`ENVI`) or several separated by commas (`ENVI, SAR`), spaces do not separate tags. YAML does not need quotes for this
- A YAML array (`[ENVI]`) still works, but it doesn't follow the specification and logs a warning
- Tag comparisons are case-insensitive
- Listing with tags only returns skills that have all of them
- By default, listing only returns general skills. Tags in `hiddenTags` (we hide `ENVI` and `SAR`) are left out so they don't crowd the context window, and a skill with a hidden tag is only listed when all of its hidden tags are requested
- ENVI skills are agent skills tagged `ENVI`. Skills that need SARscape are tagged `SAR` instead, so `["ENVI"]` never returns SAR skills and `["SAR"]` only returns SAR skills
- `get-skill` always works, regardless of tags

| Request    | Returns                               |
| ---------- | ------------------------------------- |
| no tags    | Skills without an `ENVI` or `SAR` tag |
| `["ENVI"]` | Skills tagged `ENVI` (not `SAR`)      |
| `["SAR"]`  | Skills tagged `SAR` (not `ENVI`)      |

## Locations

Each folder has a sub-folder per skill with a `SKILL.md`, and tags control when skills are listed.

| Folder                                                        | Contents                                                                              |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `~/.idl/agents/skills`                                        | Skills created by users and by `save-skill`, including skills tagged `ENVI` and `SAR` |
| `resources/agents/skills/core`, `resources/agents/skills/idl` | General skills that ship with the extension, published as VS Code chat skills         |
| `resources/agents/skills/envi`, `resources/agents/skills/sar` | Skills tagged `ENVI` and `SAR`, only loaded when ENVI is installed                    |

Folders are scanned again when listing skills and when a skill is not found, so new skills show up without a restart. Skills that are registered first win when names conflict.

`resources/agents/skills/envi` and `resources/agents/skills/sar` hold the ENVI and SAR skills. They are not published as VS Code chat skills; only `core` and `idl` are.
