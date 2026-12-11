# MCP: Skills

Skill registry that loads skills following the [agentskills.io](https://agentskills.io) specification (a folder per skill with a `SKILL.md` file) from folders and analytics repositories, and serves them via MCP.

## Tags

Skills can have tags in `metadata.tags` (a space-separated string, which is how the specification stores metadata):

```markdown
---
name: sarscape-change-detection
description: Requires SARscape. Detect changes between two SAR acquisitions.
metadata:
  tags: ENVI SAR
---
```

- Tag comparisons are case-insensitive
- Listing with tags only returns skills that have all of them
- Tags in `hiddenTags` (we hide `ENVI`) are left out of the default list so they don't crowd the context window, but `get-skill` always works and listing with the tag returns them
- ENVI Tool Workflows are skills tagged `ENVI`, and `SAR` when they need SARscape

## Locations

| Folder                         | Contents                                                           |
| ------------------------------ | ------------------------------------------------------------------ |
| `~/.idl/agents/skills`         | Skills created by users and by `save-skill`                        |
| `~/.idl/agents/envi-skills`    | Skills tagged `ENVI` that users create, saved with `save-skill`    |
| `resources/agents/skills`      | Skills that ship with the extension                                |
| `resources/agents/envi-skills` | Skills for ENVI Tool Workflows, only loaded when ENVI is installed |

Folders are scanned again when listing skills and when a skill is not found, so new skills show up without a restart. Skills that are registered first win when names conflict.

`resources/agents/envi-skills` is copied from the ENVI/IDL MCP tools repo by `build.pro` (`npm run build-mcp-tools`). It is separate from `resources/agents/skills` so that ENVI skills are not published as VS Code chat skills.
