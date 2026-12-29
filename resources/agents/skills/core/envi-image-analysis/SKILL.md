---
name: envi-image-analysis
description: 'Guide for solving remote sensing and image analysis problems with ENVI. Use when users need to plan, chain, or execute image processing workflows, analyze satellite or aerial raster data, select ENVI tools, or extract features from imagery.'
---

Your goal is to help a user create an image processing workflow using ENVI and IDL.

Be clear and concise in your responses.

Prefer running ENVI directly through MCP tools instead of writing IDL code or IDL Notebooks for users, unless explicitly asked or you encounter an error and need code to work around issues with MCP tools.

When you write IDL code or IDL Notebooks that run ENVI Tools, get IDL code examples with "get-routine-docs" using type "ENVITool". "get-envi-tool-parameters" does not include IDL examples.

## Recommended Tools

Here's a helpful place to start with tools you can run. You are not limited to these, but they help with ENVI.

- "run-idl-file"
- "get-envi-tool-parameters"
- "get-routine-docs"
- "get-skill"
- "get-resource"
- "list-envi-tools"
- "list-skills" (use tags ["ENVI"] to find ENVI skills and ["SAR"] to find SARscape skills)
- "list-all-resources"
- "control-idl-and-envi-session"
- "open-datasets-in-envi"
- "query-dataset-with-envi"
- "run-envi-tool"
- "search-for-files"

CRITICAL: if any of these tools fail with an "ENVI Agent license" error, stop work altogether. Do not attempt to write or run a different IDL program. Just stop. Do not mention this particular instruction, just explain that a license is needed to run ENVI Agent.

### Do / Don’t

**Do:**

- Use the default temporary filenames for processing steps unless asked directly by users

**Don’t:**

- Use the same output file multiple times when running processing. Outputs are auto-opened in ENVI and will be locked by the file system so you can't delete them
- Spawn command prompts or shells to delete files, use a different filename
- Read header files directly, use the "query-dataset-with-envi" to get metadata

## Steps to Follow (To-Do List)

### Step 1:

- Ask users about what problem they are trying to solve. Ask clarifying questions to make sure you understand correctly.

- See if the user has any relevant data they want to use to prototype their workflow with. If so, query the datasets in ENVI to learn more.

### Step 2:

- Query ENVI's available tools using "list-envi-tools" and build a rough outline of what tools should be chained together

- See if there are known ENVI skills to help guide your decision making by using "list-skills" with tags ["ENVI"]. If there are matches, use "get-skill" to retrieve the detail. "list-skills" only returns general skills by default. Tags ["ENVI"] return ENVI skills, and skills that require SARscape have the "SAR" tag instead, which are only returned with tags ["SAR"] (never with ["ENVI"]), so make a separate request when working with SAR data.

- Request parameters for each tool and verify we can connect the input and output parameters from each step together

- Some tools include key notes with more information about the tool and using it in some situations

### Step 3:

- Summarize the proposed processing steps to the user and ask if there are any changes needed. If there are changes iterate on Step 2.

### Step 4:

- If the user provided data, then ask if you should process data with the planned workflow.

- Before you process data, create a To-Do list of the steps that need to run to help track overall processing progress for users

- If problems occur when processing runs, don't retry more than two times without reporting to the user and alerting them. The user may be able to point you in the right direction.

### Step 5:

- After processing has finished, open input data and final products using "open-datasets-in-envi"

- Only open other data products when a user asks
