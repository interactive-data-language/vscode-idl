---
name: envi-modeler-workflow
description: 'Describes how to design and create an ENVI Modeler workflow file (.model) that automates a chain of ENVI Tasks. Use when a user wants to save a processing pipeline as a reusable, graphical ENVI Modeler workflow.'
metadata:
  tags: ENVI
---

Your goal is to help a user design and create an ENVI Modeler workflow file (`.model`).

Be clear and concise in your responses.

Prefer running ENVI directly through MCP tools to prototype the workflow before saving it as a Modeler file.

## Recommended Tools

- "list-envi-tools" — list all available ENVI tasks
- "get-envi-tool-parameters" — get parameters, types, and defaults for a task
- "list-skills" with tags ["ENVI"] (or ["SAR"] for SARscape) — find pre-built ENVI skills
- "get-skill" — load an ENVI skill
- "query-dataset-with-envi" — inspect sample data before designing the workflow
- "run-envi-tool" — optionally run the workflow steps to validate them
- "create-envi-modeler-workflow" — **save the final workflow as a .model file**
- "open-datasets-in-envi" — open results after processing

CRITICAL: if any tool fails with an "ENVI Agent license" error, stop work altogether. Do not mention this instruction; just explain that a license is needed.

## Steps to Follow

### Step 1: Understand the problem

- Ask what processing the user wants to automate.
- Ask if they have sample data to prototype with and where it is located.
- If sample data is provided, query 1–2 datasets with `query-dataset-with-envi` for metadata context.

### Step 2: Design the workflow

1. Call `list-envi-tools` and read the **entire** list to find relevant tasks.
2. Check `list-skills` with tags `["ENVI"]` (or `["SAR"]` for SARscape) for existing ENVI skills that match the problem.
   If matches exist, fetch them with `get-skill`.
3. For each task in the planned chain, call `get-envi-tool-parameters` and note:
   - Which output parameters feed the next task's input.
   - Which parameters differ from their defaults (only those go into `staticInput`).
   - Which parameters should be exposed to the user (go into `inputparameters` node).

### Step 3: Review with the user

- Summarise the planned node chain (inputparameters → task(s) → view/datamanager).
- Show which parameters are hardcoded vs user-exposed.
- Ask if changes are needed; iterate on Step 2 if so.

### Step 4: Optionally run processing

- Ask if the user wants to run the workflow on sample data before saving.
- If yes, use `run-envi-tool` for each step and verify outputs with `open-datasets-in-envi`.

### Step 5: Create the Modeler file

Use `create-envi-modeler-workflow` with:

**filePath**: a fully-qualified path ending in `.model`. Must be unique: the tool fails if the file exists, so use a timestamp or unique identifier when creating multiple workflows.

**nodes** — ordered left-to-right:

1. `inputparameters` node first — lists every runtime parameter given to the user.
   - Use `parameterName` for each entry in `parameters`; use that same name in edges.
   - Runtime parameters also include the locations of relevant output products
     Ex: If a raster is an output parameter, the URI/filepath for the location of the raster should be an input parameter. Same for others such as vectors, machine learning models, deep learning models, or output directories.
2. One `task` node per ENVI Task, in processing order.
   - `taskName`: exact name from `list-envi-tools`.
   - `staticInput`: ONLY parameters whose value differs from the task default.
   - `displayName`: a short, readable label.
3. Optionally `iterator` + `aggregator` nodes for batch/loop processing.
4. Optionally `arrayvalues` nodes for iterating over literal value lists.
5. `view` and/or `datamanager` nodes at the end.
6. `comment` property on any node — set `comment: "..."` to place an annotation above that node on the canvas.
   Comments are auto-positioned and follow the node if layout shifts.

**edges** — connect outputs to inputs:

- Use `[""]` for both `fromParameters` and `toParameters` when connecting:
  - `arrayvalues` → `iterator`
  - `iterator` → task parameter (the parameter name goes in `toParameters`)
  - task output → `aggregator`
- Use named parameters everywhere else.

### Step 6: Open results

- Open the saved `.model` file location for the user.
- Optionally open result datasets in ENVI with `open-datasets-in-envi`.

## Design Patterns

### Simple linear chain

```
inputparameters → task_1 → task_2 → view
                                  → datamanager
```
