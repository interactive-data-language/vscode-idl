# Change Log

All notable changes to the "idl" extension will be documented in this file.

For much more detail on incremental work for large features, see the developer docs in the `docs/dev/dev-notes` of the source repo.

## Preview Features

This section of the CHANGELOG documents features that have been added to the extension, but are still in an experimental phase. Feel free to try them out and provide feedback via discussions or issues on our GitHub page.

Tests and Skills for IDL Agent! IDL Agent can now create and run tests for IDL code that it generates. This comes together with a handful of new skills:

- Create IDL Package
- Create IDL Formatting configuration
- Setup IDL tests
- Write tests
- Run tests

With our new skills and test framework as a preview, please try it out and let us know of improvements for functionality or bugs that pop up.

Automatic integration with the Code Spell Checker extension! This preview feature includes a dictionary of routines, keywords, properties, and more for the IDL Language, removing false positives from the spell checker's detections.

## 7.0.0 - December 2026

Added support for the `\uXXXX` and `\u{X...}` Unicode escapes in IDL template literals.

New settings for ENVI's MCP Tools:

- Fine-tune which ENVI Tools can be invoked by ENVI Agent with a new whitelist and blacklist option

Updated GitHub Copilot integration to support the latest version of VS Code. This update marks a big jump in our version of VS Code that we support (you need to be on the latest as of Nov 20th, 2026).

Adjusted ENVI MCP tools to reduce the amount of text/context that they consume (input and output parameters).

Fixed an issue where incorrect file extensions could be passed in for output files for ENVI Agent. We now sanitize the files to fix the extension to make sure the agent can stay on track.

For files that don't have a folder specified, we set the folder to ENVI's temporary directory to help keep outputs in one location.

Added a new MCP tool that can create folders. This is to reduce errors when some agents have a hard time running IDL code, or are restricted from executing shell commands, to manipulate the file system.

Migrate from prompts to skills for the extension, which has a few changes:

- Rename of "prompt" MCP tools to "skill" tools
- Refactor the prompts in the extension to match the agentskills.io standard for skills
- Tightened up the names/descriptions to be more fitting
- Migrated to VS Code's formal contribution point for skills. As part of this, we no longer search user folders for skills.

As part of this migration, we automatically remove any folders from the "~/.idl" directory for the "chat.promptFilesLocations" setting.

ENVI Tool Workflows are now skills (following agentskills.io), which is a breaking change:

- Workflows are skills with `metadata.tags` of `ENVI`, or `SAR` for workflows that need SARscape. Tags are a comma-separated string (i.e. `tags: ENVI, SAR`) because the agentskills.io specification only allows strings in `metadata`, and are compared case-insensitive
- Use `list-skills` with the tags `["ENVI"]` to find them (or `["SAR"]` for SARscape workflows) and `get-skill` to read them. By default, `list-skills` only returns general skills, ENVI and SAR skills are only returned when you ask for their tag (and never together) so they don't crowd the context window
- The "list-envi-tool-workflows", "get-envi-tool-workflow", and "save-envi-tool-workflow" MCP tools are removed. A new "save-skill" tool saves skills (including skills with the `ENVI` and `SAR` tags) to "~/.idl/agents/skills". You can also create skills in that folder by hand, new skills are picked up the next time skills are listed
- Skill frontmatter supports all fields from the agentskills.io specification (`license`, `compatibility`, `metadata`, `allowed-tools`). Skills that don't follow the specification still load, but a warning is logged
- Existing workflows in "~/.idl/agents/envi-tool-workflows" are converted to skills automatically, and the old folder is renamed with a ".migrated" suffix
- The `idlpackage.json` metadata properties `envi_tool_workflows` and `idl_tool_workflows` are removed, use `agent_skills` and tag the skills
- Agent server config version 2.0.0 merges the ENVI Tool Workflow whitelist and blacklist into the skill whitelist and blacklist (existing config files are migrated). The "list/envi-tool-workflows" REST endpoint is removed and "list/agent-skills" includes the tags for each skill

Moved the instructions that we manage to "~/.copilot/instructions" (native GitHub Copilot location). Any files from the old "~/.idl/agents/user-instructions" folder are moved there so they are preserved, and the old folders are removed from the "chat.instructionsFilesLocations" setting.

Improved the rendering of IDL code blocks in comment blocks. We now don't use comment-color for code that doesn't match a pattern (i.e. parentheses).

Also fixed an issue with in-line IDL code comment blocks breaking highlighting in routine comments.

In the MCP Tool "Search IDL Routines", add a new option for the LLM to control the limit on how many responses are returned by routine type.

New and updated configuration files for controlling IDL in a workspace: `idlformat.json` (formatting/style), `idltest.json` (tests), and `idlpackage.json` (packages). All three share the same format conventions and have JSON schemas, so the VS Code UI provides hover help, validation, and auto-complete when editing them.

Renamed the IDL formatting/style configuration file from `idl.json` to `idlformat.json` for consistency with `idlpackage.json` and `idltest.json`. Existing `idl.json` files continue to work, but are deprecated: if both files exist in a folder, `idlformat.json` is used.

Added three commands to initialize configuration files in a workspace folder: `IDL: Initialize Formatting Config` (`idlformat.json`), `IDL: Initialize Package Config` (`idlpackage.json`), and `IDL: Initialize Test Config` (`idltest.json`). Added a JSON schema for `idltest.json` for validation and completion, and a new `idl-init-package` skill for agents that creates all three files for a new IDL package.

Updated major libraries and tooling, including the language server (LSP) libraries, Nx, TypeScript, and Angular. Migrated the MCP server to version 2 of the MCP SDK with stateless tool execution.

Fixed an issue with running ENVI Tools where the agent wasn't told paths didn't exist (some models hallucinate filepaths, this makes sure the LLM gets the feedback on what was incorrect when running a tool).

The MCP tool "get-idl-state" will now start IDL when called, if IDL is not running.

Resolved a problem converting older ENVI Task files to the right schema for agents to run.

Migrated documentation lookup to IDL 9.3 and ENVI 6.3. In the future, the documentation for the extension can be updated much more easily. We can replace docs for different ENVI modules as updates are released. In the past, we waited until all modules were migrated to the next version to do this. This means docs should now be better about matching the latest version of IDL, ENVI, and related modules.

## 6.2.2 - September 2026

Fixed an issue with parsing multi-byte characters from the IDL Machine which caused them to not display correctly.

Added an icon to the IDL Webview which appears when viewing profiling results.

Resolved an issue where we were launching the language server with a version of node.js that is too old.

Tweaked IDL and ENVI instructions to specify which MCP tools to use to help answer user questions.

## 6.2.1 - September 2026

Resolved an issue with VSCode 1.136 that caused VS Code and the extension to crash when starting a session of IDL.

Updated SAR workflows for ENVI Agent to help load preferences correctly when picking up processing in the middle.

Added a new ENVI Tool Workflow for being able to build layer stacks and band stacks.

Removed some ENVI Tasks from the list of available ENVI Tools that were confusing ENVI Agent.

Fixed an issue with whitelist and blacklist for ENVI tools not being applied correctly.

## 6.2.0 - August 2026

This major release brings some new and renamed MCP tools for agents to use with IDL and ENVI. Here's the breakdown:

- New tool `get-idl-state` that allows an agent to learn about variables, call stack, and more for the current IDL session

- New tool `control-idl-debugger` which allows an agent to debug like a person through setting breakpoints and stepping through code

- New tool `query-idl-session` for running single-line commands at the current scope/location for IDL. This differs from our other MCP tools which run code as a main level program not from the current location.

- New tool `save-envi-tool-workflow` lets you save a new ENVI-based processing workflow to disk that you can re-use later. The intended use of this tool is to run after you have stepped through an image analysis workflow so you can save it for later. See below for more details.

- Renamed `execute-idl-code` to `run-idl-code`

- Renamed `execute-idl-file` to `run-idl-file`

- Renamed `manage-idl-and-envi-session` to `control-idl-and-envi-session`

IDL Agent can now access and use the Python included with IDL and ENVI installations. It should be able to: install packages, run Python code, and write IDL routines that mix/match with Python.

The debug console now supports auto-complete! This small change helps make the interactive debugging a little more user friendly. The completion triggers are different from normal text editing (tab is accept instead of enter).

Re-organized the folder structure for agentic tools. We now use "agents" in your .idl folder instead of "github-copilot" and we do the same for some files included in the extension.

Fixed an issue where the prompt folder for ENVI Agent and IDL Agent wasn't getting populated all the time.

Fixed an issue where ENVI Tool parameters with defaults were marked as required when they should be optional with default values passed through.

Fixed an issue with an incorrect image encoding being returned by the MCP server when taking a screenshot in ENVI.

Fixed an issue where post-processing IDL code would fail.

Fixed an issue where we incorrectly parsed comment blocks in template literal strings.

Updated auto-complete to send keywords when typing in the middle of a variable.

Added missing properties for IDLffShape, resulting in errors for missing keywords in IDLffShape::GetProperty.

For all structures provided by IDL and ENVI, added `getProperty` and `setProperty` procedure methods. These were not always covered by our documentation parsing, and they exist for most classes.

Added a new setting under GitHub Copilot for the extension that allows you to disable automatically registering the ENVI instructions for GitHub Copilot. If you disable this setting, you need to restart VSCode in order for the changes to take effect.

Added a new problem code that detects when named keywords in a routine definition will be ambiguous and cause runtime/execution errors.

Resolved an issue where we were setting all ENVI URI input parameters to have a default, temporary filename generated when this was not always the right case. We now only do that when the parameters are connected to a raster/vector output (or similar).

Resolved an issue where the extension would not always properly detect if IDL or ENVI has been installed or not. Uninstalled versions of IDL or ENVI kept folders around, and we now check for the presence of the IDL executable instead of the folders.

Added a new example notebook that shows new IDL features. You can find this under the IDL sidebar in: IDL Tutorials => Example Notebooks => IDL 9.3 New Features

Resolved some broken links in the documentation.

### ENVI Tool: Save ENVI Tool Workflows

Added the ability to plug in your own ENVI tool workflows locally using ENVI Agent. To do this, navigate to the "agents/envi-tool-workflows" folder under the .idl directory. Then:

1. Create a new markdown file with the name of the file being the name of the workflow (Ex: "Process imagery with ship detection deep learning model.md")

2. Populate with the content for your workflow. Here's an example for image registration:

```markdown
## OVERVIEW

Align two images to one another by finding matching features and warping one image to match the other.

## REQUIREMENTS

**Required Data**:

- Base image (reference with accurate georeferencing)
- Warp image (image to be corrected/aligned)

**Data Best Practices**:

- Base image should have higher quality georeferencing (e.g., orthophoto, standard projection)
- Images should have overlapping coverage area
- Images should contain identifiable common features

## KEY CONCEPTS

**Base vs. Warp**: The base image is the "truth" reference. The warp image gets resampled to match the base image's coordinate system and pixel grid.

**Tie Points**: Matching pixel locations between images. Automated methods find hundreds of candidates, but filtering is critical to remove false matches.

**Transform Types**: Different geometric corrections suit different distortion types:

- **RST (Rotation, Scale, Translation)**: Simple shifts and rotations
- **Polynomial**: Handles shearing and non-linear distortions
- **Triangulation**: Best for local terrain-induced distortions

## WORKFLOW

Execute all steps in order for accurate registration.

### Step 1: Assign Image Roles

Establish reference (Base) and image to correct (Warp) by reviewing map information for both images.

**Notes:**

- **INPUT_RASTER1 (Base)**: Assign image with better georeferencing (orthophoto, standard projection)
- **INPUT_RASTER2 (Warp)**: Assign image needing correction (raw aerial photo, arbitrary projection)

### Step 2: Generate Tie Points

Automatically find matching features between images by selecting method based on sensor types.

**For similar sensors (Optical-to-Optical)**, run **GenerateTiePointsByCrossCorrelation**.

**Notes:**

- Standard method for same-modality registration
- Finds features with similar pixel intensity patterns

**For different sensors (Multi-Modal)**, run **GenerateTiePointsByMutualInformation**.

**Notes:**

- Use for SAR-to-Optical, Thermal-to-Visible, or other cross-sensor registration
- Works when pixel values don't correlate linearly

### Step 3: Filter Tie Points

Remove false matches (outliers) that would distort final image by running **FilterTiePointsByGlobalTransform**.

### Step 4: Warp Image

Resample warp image to match base image's coordinate grid by running **ImageToImageRegistration**.

**Notes:**

- **WARPING = 'Triangulation'**: Best for terrain-induced local distortions (recommended)
- **WARPING = 'Polynomial'**: Smoother global fit for systematic distortions
```

3. Open a new chat and ask "What ENVI tool workflows do you have available?" and your new workflow should appear.

## 6.1.2 - July 2026

Resolved an issue where tool calls would appear to hang to GitHub Copilot when it has been more than 5 minutes.

Resolved an issue with the "list-all-envi-tools" MCP tool which now returns true JSON to match GitHub Copilot's new desire to try and minimize context.

Changed the MCP Tool "take-envi-screenshot" to now do two things:

GitHub Copilot should use a sub-agent to analyze the image so it doesn't linger in the context of your chat

Screenshot maximum size limited to 512 x 512 for now to reduce token costs

Updated the MCP server to add strict checking on all input parameters to tools. This helps LLMs course-correct when they hallucinate and pass in parameters that are not valid.

Updated the "open-datasets-in-envi" MCP tool to validate that datasets are passed in. If no datasets are provided, then an error is thrown.

## 6.1.0 - May 2025

New feature for ENVI Agent: ability to create ENVI Modeler Workflows! You can now ask questions like:

- Help me create an ENVI Modeler Workflow to detect change detection using spectral indices. Have the spectral index as an input option.
- [After you run processing] Can you generate an ENVI Modeler Workflow from the processing steps that we just walked through?

Added a new MCP tool called "Take ENVI Screenshot" which will grab a screenshot of the ENVI display and return it to the LLM. As long as you are using a multi-modal model, the LLM will be able to interpret what is in your display.

Fixed an issue where the "Restart" debug toolbar item only reset IDL and did not, in fact, restart IDL. It now stops and launches a new session.

Refined the ENVI instructions to include more detail about how and when to use different tools.

Fixed an issue where a semi-colon was added to IDL_DEFAULT search path on mac and Linux.

Fixed an issue with ENVI Coord Sys where it was a string instead of a number.

Changed the "manage-id-and-envi-session" MCP tool to only start the ENVI UI. Headless was causing some issues when trying to interact with the UI, so narrowing the capabilities for now.

## 6.0.2 - March 2026

Fixed an issue where, if IDL crashed or was stopped by the user, GitHub Copilot would not be notified and get in a bad state.

## 6.0.1 - March 2026

Add special instructions back in for ENVI like we have for IDL. These were disabled as a release in February broke the functionality, but it works again now.

This means that you don't need to type "/envi" to have workflow planning happen.

## 6.0.0 - March 2026

Introducing IDL Agent and ENVI Agent! This marks our first initiative to enable LLMs to more effectively use ENVI and IDL. Here's what they can do:

- Write and run IDL code like a modern developer

- IDL instructions are automatically configured for you and, through our extension settings, you can add your own instructions too

- Plan and execute remove sensing workflows with ENVI (requires ENVI to be installed)

- Open data in ENVI, run tools interactively, and summarize workflows as notebooks or code

Important note: These agents are auto-configured through VSCode and are based on MCP tools and instructions. Note that they are agents in name and not the VSCode agents that you can select in new chats.

### Other Changes

Migrated support for our MCP server to use the formal VSCode API instead of setting configuration.

The MCP server will automatically find a port and be accessible when creating a nee chat.

You need to have ENVI installed to run the ENVI MCP tools.

The IDL type parsing logic uses a formal parser which addressed some issues and bugs. This new parser is more robust and offers some added benefits:

- Full support for literal types (numbers, strings, etc.)

- Track the literal value for types, which you will see in hover help

- Reworked hover help for types that uses our IDL syntax highlighting and is aware of variables, keywords, properties, and more.

- Our hover-help for properties from task files now uses choice lists and gives more insight into what valid parameters can be.

- Another benefit of the new type parser is much richer type information about parameters and their literal values

Syntax highlighting for types has been updated to match the new type parser which resolved some issues with types not being highlighted in docs blocks.

Revamped hover help for variables, arguments, keywords, and properties to support new type changes.

Fixed a typo in one of the paths we check to find IDL on Mac when you have ENVI + IDL installed

New preference (enabled by default) that has the theme of IDL and ENVI match that of VSCode. This means, if you have a dark mode programming theme, IDL and ENVI will launch in dark mode. Do note that, if we detect `IDL_THEME` as an environment variable, this preference has no effect.

Change the way that we detect the types from ENVI and IDL tasks in your code. If we don't know which ENVI or IDL task you are using, we set the type as a generic ENVITask or IDLTask. This makes sure you still get some type of auto-complete and hover help for a better developer experience.

Fixed an issue with task generation not correctly adjusting the names of paired parameters.

Fixed a bug with IDL Notebooks embedding odd graphics from the ENVI UI when running cells with the ENVI UI open.

Fixed an issue where empty paths could be added to the IDL search path through VSCode settings.

Re-worked the logic for managing and setting IDL's search path. It follows this process:

- If you have workspaces open, and have opted in to adding to the path (default), add each folder
- If you have set IDL's path through VSCode preferences, add each folder
- If you have IDL_PATH in your environment variable, add each folder
- Always make sure the IDL_DEFAULT path is present

Added a new utility to migrate ENVI Deep Learning IDL code to ENVI Deep Learning 4.0 API (there were some task name changes.)

Fixed an issue where the IDL directory was not being automatically set on extension startup when it hasn't been specified.

Fixed an issue where, if IDL was not configured on a machine, that hover help generation would fail when getting links for images.

## 5.1.0 - August 2025

This verion introduces a new selection of IDL Tutorials! These come as a collection of notebooks to help new users get up and running. In the IDL sidebar, you'll see a new section called "IDL Tutorials" with language-specific content.

> With this change, we have also migrated the ENVI and IDL Example notebooks under the tutorials section.

Add a new auto-complete for block statements (i.e. if-then-begin) that functions much better compared to what we had. If there are any weird cases, or cases for block auto-complete that are missing, let us know and we can add them in.

Add a new sidebar entry to launch a session of ENVI and IDL. Requires an ENVI license and that you are using the IDL that is packaged with ENVI.

With the extension including GitHub Copilot integration, we have changed the extension so that it always activates in VSCode. Otherwise tools in Agent mode through GitHub Copilot would fail to run as our extension was not started.

Tweak hanging indent for procedures and procedure methods to use the first comma as the syntax we align to.

Fix an issue with catching standalone expressions where the problem would be incorrectly reported for chained property access.

Fix docs issues with `colorbar()` function not having all properties for keywords.

Fix docs issue where "ipm" was an unknown structure and would throw fake errors when using the static methods on the class.

Fixed an issue where IDL would show an error message about being unable to check the version if you had an IDL_STARTUP file specified that generated output.

Potentially fix an issue with auto-complete that would occur sometimes with code blocks.

Updated type parsing to support older code that used the name of the functions to create arrays as array types. We now map types such as "bytarr" to the proper IDL types of "Array<Byte>" for full type/auto complete support.

Tweak notebook formatting that removes the trailing space at the end of cells. When you have many cells, this adds empty space that's not always needed or helpful.

## 5.0.1 - July 2024

Fix a bug with IDL Notebooks when you would open a new notebook though the MCP tools.

## 5.0.0 – July 2024

This release introduces a significant evolution in extension functionality, warranting the major version bump to 5.0.0.

### ⚠️ IDL 9.2 Dependency Notice

Some features introduced in this release depend on **IDL 9.2**, which is scheduled for release in **July–August 2025**. If you are not using IDL 9.2, these not all features will not be available.

---

### The IDL Machine

With IDL 9.2, IDL now offers **native integration with VSCode**, bringing substantial improvements in performance and user experience.

- Faster startup and more responsive command execution

- Pause support is now fully functional on Windows

- Debugging shows better information about variables and their values

- Debugging workflow, and inputting commands in the debug console, has been completely re-worked for a more streamlined user experience and consistent keyboard focus

- Improved detection of when IDL is idle and ready for input

- Internal commands are excluded from command history

- Support for the `read` procedure (interactive user input) in the VSCode Debug Console and IDL Notebooks

- Enhanced progress reporting:
  - Native integration with IDL Notebooks

  - Cleaner output in the VSCode Debug Console

VSCode will automatically detect whether your IDL version supports these new features. The legacy debugger remains available for compatibility with older IDL versions and continues to work with both debug sessions and notebooks.

**Note:** The status bar (bottom-left of VSCode) will no longer display a custom prompt unless you're using IDL 9.2 or newer. This was necessary to streamline the new integration.

---

### 🤖 GitHub Copilot Integration

We've added initial support for **GitHub Copilot in Agent Mode**, enabling AI-powered interactions with IDL.

#### Available Actions:

- Start an IDL session

- Execute IDL code

- Create and run IDL Notebooks

- Launch ENVI

- Open files in ENVI

This marks our first step toward AI-assisted development in IDL. More capabilities will follow and feedback is welcome!

---

### 🌐 Web Extension Support

We now provide a lightweight version of the extension for the **web-based version of VSCode**.

#### Current Features:

- Syntax highlighting

- File association for `.pro`, `.sav`, and related files

- View support for IDL Notebooks

> ⚠️ This version does **not** support advanced language features such as auto-completion, hover help, or code execution.

Let us know if you'd like to see more features supported in the web version.

---

### Fixes and Improvements

- **Windows-specific fix:** Resolved an issue where IDL's path was incorrectly set when no workspace was open, potentially causing slow startup.

- **Notebook stability:** No longer reports false errors when stopping a cell mid-execution.

- **Cancellation handling:** User actions like code execution now correctly respond to cancellations, preventing misleading error messages.

- **Format-on-save:** Fixed an issue where saving twice was required to trigger formatting.

- **Formatting supports hanging indent:** There's a new option in the formatter that allows you to enable hanging indent instead of the default block indent.

- **Formatting with syntax errors**: Improved handling of two scenarios where formatting would run when it shouldn't and would break your code.

- **Outline now enables sticky headers:** The outline has been updated to provide a sticky header showing you what routine you are working inside of

- **CLI progress handling:**
  - IDL Notebooks now mimic terminal output

  - VSCode Debug Console shows progress updates on new lines (due to inherent limitations)

- **Notebook auto-print logic:** Corrected auto-detection of implied print for consecutive lines.

- **Startup checks:** Directory validation for IDL now occurs when starting a session, not during extension startup.

- **Autocomplete improvements:** Property and keyword documentation in hover and auto-complete lists are now alphabetically sorted for easier navigation.

- **Syntax highlighting:** Enhanced for commands like `.compile`, with proper support for strings, comments, and theme-friendly styling.

- **Hover help:** Fixed a typo in task file documentation.

- **ENVI + Notebooks:** Starting ENVI UI in a notebook now disables graphics embedding in that cell to prevent blank/empty outputs. For best results, use a dedicated cell to start ENVI and separate cells for visual output. issue where saving twice was required to trigger formatting.

- **Syntax highlighting and method detection**: Fixed an issue where we would not properly highlightor parse procedure and function methods when in case/switch statements.

- **Legacy Documentation Parsing**: Updated the docs parsing for older style code comments to support a wider range of parameters that we parse (i.e. data type, direction) and multi-line starter blocks of docs

- **Logical Operator Detection**: When using compile option `idl3`, we now detect and warn about certain operators being used. These have custom code actions to fix and also get fixed with formatting on save

- **Notebook Variable Detection**: Fixed an issue where IDL Notebooks would incorrectly report a variable as undefined when it was, in fact, defined.

### Other Bug Fixes

Fixed a parsin error where we would confuse case/switch if statements and methods

Manually updated some documentation to account for missing/invalid keywords that were actually correct.

## 4.7.1 - December 2024

Fixed an issue with the IDL Webview that showed a blank tab when opened. This affect things like the profiler in the extension.

If there are unexpected errors in the webview, we now try to catch them and alert the user. Errors should be printed to the logs and a button will appear to make it easy to report an issue if this happens in the future.

Added basic support for symbolic links and managing files that have symbolic links. This includes tests for baseline user experience as well.

When we encounter a file with a symbolic link, we report problems for the true file on disk (not the path including the link). This means you won't see problems actively reported for the file if you edit it as a link.

Resolved an issue where task file generation wouldn't update your original code with a main level program if you didn't have one.

## 4.7.0 - November 2024

Added the ability to statically determine the return types for functions and function methods that don't have documentation. This means that, for the following example, we properly detect that we return an IDL Long (because of `compile_opt idl2`):

```idl
function myFunc
  compile_opt idl2
  return, 42 ; or is it 84?
end
```

This marks the first step of an iterative process to automatically detect types from code when you don't have strict documentation. We can also, in the future, check to make sure actual return values match docs.

In order to detect types from your code, we had to make some pretty big changes to the language server in order to properly resolve types that don't come from documentation. With that, if you notice any odd behaviors or issues, please reach out to us on Github to let us know of any problems. For large workspaces, such as the IDL lib folder, this means it will take about 1.5-2.5 more seconds to parse your code (depending on complexity of your code base and how many routines are called in other files).

In order for our type detection functionality to work correctly, we did have to revert a change we recently made to reduce long-term memory usage of the language server.

However, we did tweak the in-memory cache for parsed files to optimize performance. We no longer copy complex data structures which adds a 10-15% performance improvement parse speed and helps reduce memory usage.

Optimized the language server change detection process to focus on only routines/globals that have changed and not everything in a file (change detection is a process for validating usage of routines in other files when the source definition is updated).

Changed the error message reported when we can't find a structure definition. This adds some context for why we might not know about a structure definition to help users who aren't following best practices/standards.

Fixed a bug where code actions were not appearing in notebook cells.

Fixed an issue where code actions, in notebooks, incorrectly fixed issues on the first line of a cell.

Fixed an issue where the language server was not correctly detecting pointers being de-referenced. This caused false errors for "standalone expressions" to be reported and for formatting to not function correctly.

Update extension docs with the latest version of node.js that we require (to work around language server crashes).

Updated hover help packaged with the extension with ENVI 6.1, IDL 9.1, and ENVI Deep Learning 3.0.1 docs

Tweak the logic for how we respond to settings changes for problems that we report. This change means, as you change which problems you want reported in real-time, the problems tab in VSCode will add/remove problems that you do/don't want to see. Previously you would need to restart VSCode for the changes to take effect.

Improved the logic when checking if we report problems or not for a file to account for the folder on IDL's path being recursive or not.

Fixed an issue where, when disabling problems from duplicate routines, they were still being reported.

Updating our formatting logic to add a final line feed or carriage return after the last line of a file when formatting your code.

Potential fix to resolve canonical (true) filepaths when you have symbolic links in your workspace or on IDL's search path. This should fix a problem where the same file was incorrectly having two paths and reporting duplicate problems.

## 4.6.2 - September 2024

Changed the language server startup process to remove all files from memory after initial startup. This reduces RAM by 0.25-0.5 GB of memory after startup, depending on the volume of code in workspaces and on your path.

When we clean up the language server (happens every 5 minutes), we now check our in-memory cache and remove any files that haven't been accessed recently. Helps reduce overall RAM when VSCode is open for long periods at a time.

Changed the way that the language server sends work to the threads that parse code. The main difference is that we no longer send the parsed version of code back to the main thread which we were doing.

For large files, this had a significant impact on perceived performance as the worker threads could get locked serializing and de-serializing objects (also leads to more memory usage). Now, large files like slicer3.pro which are included in the IDL installation, provide auto-complete and hover help in about ~0.5 seconds instead of 5+ seconds.

Fixed an issue where, from the JSON settings editor, a valid extension setting would be highlighted as being an incorrect value.

Fixed an issue where the "don't ask again" options didn't honor your choice for using IDL as the formatter.

Fixed an issue where "none" style for functions and procedures was not being honored as expected.

## 4.6.1 - September 2024

Added layer controls to the Notebook Map.

- Generic title for each layer (raster/vector)
- Slider to make transparent or not

Layers have a handle which allows you to use drag and drop to re-order them. As you re-order, the map updates with changes.

Notebook maps now listen to theme changes from VSCode and, when swapping between light and dark themes, the basemap will update to match the theme of VSCode (light map for light theme; dark map for dark theme)

Fixed an issue where we weren't properly detecting keywords for `obj_destroy` when a custom object class had a `::cleanup` method present

Fixed a bug with auto-complete where, instead of variables, arguments, or functions, you would end up with procedures being suggested inside of a procedure call.

Similar to `call_function()` and `obj_new()`, add special auto-complete for `call_procedure` to give you the list of procedure names with string literals

Fixed a bug where we were incorrectly detecting standalone expressions and reporting as problems.

Fixed a parsing issue where we would not correctly determine the end of ternary operators which could report errors incorrectly in your code.

Re-worked auto-complete to function the same way as hover help. Now, we determine types of features to send from one of our worker threads and then the main thread builds out the completion items. The advantage of this is that we can now send back documentation and other information (which doesn't exist in our worker threads).

## 4.6.0 - August 2024

Fixed an issue where we open a file that we have stopped in, even if it is compiled as a SAVE file. Now, only PRO files will be jumped to.

Fixed an issue where, if you have a comment block before and after a routine definition, the second comment block is picked. We now only use the comment block after a routine definition if we did not find one just before.

Fixed an issue where documentation after a routine definition wasn't properly reporting problems.

For both of the problems above, and for documentation inside of a routine, the interior comments must be on the next line after the definition otherwise they will not be detected. If this breaks existing behavior for you, let us know and we can change it back!

Resolved an issue where, when routine definitions changed, problems were not properly detected as they should be. Example: changing the name of a keyword should have an error appear in any file that used the old keyword.

Notebooks now support compiling files! If a cell only has comments and compile statements, then it will be executed as a batch file. This allows you to merge notebooks and traditional editing/creation of PRO code.

Updated the "Hello World" IDL Notebook example with this new behavior.

Improve auto-complete for executive commands.

For `.compile` we now have auto-complete for files known to the language server.

Created a new concept called a Routine Definition File for IDL. These files allow developers, who deliver code as SAVE files or as DLLs/DLMs, to provide documentation so that other users get hover help, auto-complete, and the ability to create notebooks automatically from examples in the docs.

> See the new documentation page [here](https://interactive-data-language.github.io/vscode-idl/types/routine_definition_files.html) for more information.

Fixed an issue where we were not correctly detecting unclosed quotes when there was an escaped quote within the content of the string.

Re-work the toolbar for animations in IDL Notebooks. The new toolbar uses the same colors/style as the sidebar and will look good on most themes. There was an issue, after a library update, where colors for high contrast themes did not work with the slider and have now been fixed.

Notebook maps (requires ENVI) now have a button that will reset the view to the initial state. Helpful in case you zoom out or lose the location of your imagery while zooming/panning around.

## 4.5.1 - May 2024

Continuing with our story of IDL Notebook user experience, each session of notebook now gets it's own instance of IDL! This means a few things:

- You can now run more than one IDL Notebook in parallel! This makes it easy to crank through data or multi-task to your heart's content.

- Each session of IDL notebook is sand-boxed and a separate process. This means notebooks won't interact with each other.

- When you close an IDL Notebook, the associated IDL Kernel is automatically stopped

- A new sidebar entry in the Notebook section, allows you to stop all IDL Notebook Kernels

Remove a false error report when you stop IDL (terminate the process) while it is running

Fixed an error where we were not automatically returning from the main level when you compiled a main level program.

Fixed an issue in IDL Notebooks where, once ENVI is started, a notebook no longer can embed multiple graphics in a single notebook cell.

When ENVI is started, as long as the UI is not present, we now embed direct graphics. If the ENVI UI is open, we dont embed direct graphics.

## 4.5.0 - May 2024

New-and improved IDL Notebook user experience!

- When compiling cells, we don't show you the output from compiling to focus on what runs

- The paths for notebook cells have been cleaned up and are now easy to read (before they had IDs in the names of the paths)

- Notebook cells now offer implied print! For main level programs (i.e. cells by default), we detect and automatically print variables, outputs from function calls, and expressions like "2 + 42". You can see some examples of this in our sample IDL Notebook included with the extension.

- Variables that will be printed have a special semantic token highlighting applied to them to make it clear it is not being interpreted as a procedure. This depends on your VSCode theme, but should either look like other variables or stands out compared to procedure calls.

- After running a notebook cell, we check to see if there is any output. If there is no output, we do not create notebook cell output. Previously we always added output to cells, even if there wasn't anything to track.

Fixed an issue where we incorrectly reported an error when using the property index signature to retrieve a property. This affected statements of the form "struct.(0).(0)"

Add icons for the languages that we contribute to the extension

Add human-readable names for the languages that we contribute

Fixed an edge case when reporting that a variable cannot be indexed with the `!null` type

Type detection now properly handles the following cases:

- Any statement using `&&` or `||` will return boolean type

- Any statement using a logical operator should return the correct type (i.e. `eq`, `ne`, `le`). For example: `[1,2,3] eq 5` should give a type of `Array<Boolean>`. This supports lists, hashes, orderedhashes, and dictionaries.

These type changes help fix scenarios where we were incorrectly reporting errors for extension users.

The extension now automatically detects when you have code that is "standalone" which needs to be assigned to a value (or have a value assigned to it).

When running IDL through the debug console, we now properly catch stops/breakpoints that aren't a result of manually sending commands to IDL. This supports use cases where widget/UI applications are running and hit a stop or breakpoint in a callback routine.

Moved the following features out of `preview` since there have been no reported issues:

Added the ability to convert a notebook to a PDF! This requires an additional extension called ":"Markdown PDF", which you will be prompted to install. This includes:

- A new sidebar entry for PDF generation and a button in the top-right of the notebook to generate a PDF

- When you click the button to create a PDF, as long as your notebook is saved to disk, it will create Markdown, open it, and start the PDF generation process

- Once finished, it closes the Markdown file

- The Markdown and PDF file use the same base name as your notebook. Meaning if your notebook is called "My-notebook.idlnb" you will have a "My-notebook.md" and "My-notebook.pdf" file generated in the same folder

- You do need to save your notebook to disk so we have a path to write the Markdown and PDF files

## 4.4.2 - April 2024

For notebook cells, syntax errors are now highlighted and problems are reported on the lines that have errors. This behaves the same as PRO files when using the debug console as well.

When you run a notebook cell, and IDL stops running, we now show the line in the cell that was stopped on to help track down problems.

Syntax error and notebook decorations now cover the whole line instead of just the text on the line to help make them pop more.

Improved the user experience for breakpoints when working with IDL. Some of the new behaviors include:

- Properly setting breakpoints when you add them to a file before IDL starts

- When you manually compile any file, we synchronize the actual location of breakpoints with VSCode

Fixed a rare error where, when IDL was running in the debug console, we would fail to fetch internal information about IDL.

When converting notebooks to PDFs, add a short pause before generating the PDF try avoid having to click the button twice.

Fixed an issue where, when you would delete a notebook cell that had reported problems, the problems would always stick around in the "Problems" tab of VSCode

Re-worked quote formatting to not potentially break user code. There are a few edge cases where the quotes cause errors when they were flipped from single to double (or double to single). Now, all quotes preserve the interior content of the string so that IDL interprets them the same.

Fixed a small issue with syntax highlighting where we weren't detecting escaped quotes (and highlighting them) as we should have.

Tweak setting IDL's DLM path when launching so that users can specify custom paths through normal environment variables and have it be supported.

When IDL starts up for notebooks, we now check to make sure you have at least IDL 8.8.0 which has some required updates in order for the notebooks to function as expected.

Updated the main README and notebooks docs to reflect the version requirements.

When IDL starts for Notebooks, we update the kernel indicator in the top-right of the notebook to show the version of IDL we are using. We use this now instead of the pop-up window that used to appear.

## 4.4.1 April 2024

Fix a bug where watch variables were being executed and causing chaos in IDL debug sessions

## 4.4.0 - April 2024

Fixed an issue where the names of ENVI and IDL tasks were incorrectly lower-case instead of what the user had specified in the task files.

Resolved a long-time bug where internal output would appear in the debug console when running IDL in VSCode.

Reworked routine signatures that appear in hover help to be more user friendly!

- You can now copy/paste the signature blocks and each one is valid IDL code

- No brackets surrounding optional parameters

- For functions and function methods, the return type is added before the routine syntax

Changed the output from IDL in the debug console so that it no longer prints "IDL>" or "ENVI>" for a new user experience compared to the IDL Workbench.

Fixed an issue with fast parsing where line continuations and comments were not handled correctly which would make parsing miss keywords, arguments, and make some up.

Add back in the Terminal commands and buttons to the IDL sidebar for users that prefer to use terminals instead of the debug console.

Fixed a bug that incorrectly reported a type incompatibility when using statements like `val eq !null`

To help accentuate syntax errors in files, lines are now highlighted.

As part of the syntax error line highlights, we have the framework to support code coverage in the future! Which should be coming in a release at some point.

Tweak the snippets for for loops to use n_elements() on a variable instead of having a static value

Re-work the logic for running files to be much more flexible. Here's how it behaves:

1. If you have a main level program, compile the file and then run the main program

2. If you have a procedure or function as the bottom-most routine, attempt to call without any arguments keywords

3. If you have a function method or procedure method as the bottom-most routine, we do not run anything

4. If we detect a syntax error when we compile your file, we stop before running

Fixed an issue where, when a parameter had the name "file", "http", "https", "s3", or "ftp", it would incorrectly be skipped with docs parsing.

## 4.3.1 February 2024

Resolved an issue where the language server would take a while to startup when you didn't have any workspace folders open. It should be almost instantaneous now!

Resolved an issue where problems were not correctly reported (or honoring settings changes) for files that didn't belong to a workspace.

Added more controls to help fine-tune problem reporting and be able to disable it altogether:

- Add code actions for being able to easily disable problem codes from within the editor for a workspace or user settings

- Code actions work for notebooks or PRO files

- Added an IDL comment-based API to control how problems are reported for files and lines of IDL code

- Added a new preference that will disable problem reporting altogether

Update documentation for all problem codes to point to our configuration guide for how to disable problems

Fixed an issue where, after the new documentation was added to the extension, that we no longer correctly opened example notebooks.

With the addition of new commands for code actions and fixing reported problems, we have retroactively removed some from the command palette that were meant for internal use.

## 4.3.0 February 2024

Added official documentation to the extension! It is hosted on Github pages and a local copy is included with the extension.

- If you are offline, and working locally, you can update your preferences to serve the docs through the language server

- If you do use local docs, make sure that the port is free and not currently in use

- All problem codes include links that, based on your preference, will take you to examples in the docs and tips to fix

- Let us know if there are more things that need to be documented, or if documentation can be improved in any way

Fixed a bug where python statements of the form ">>>" were incorrectly formatted with an extra space after the arrows.

For the upcoming release of ENVI Deep Learning 3.0, added a new pipeline for migrating code from older to newer versions. While we typically do not make breaking changes, if we ever do, we now have a pattern to help automate getting your code up-to-date with the latest version of IDL, ENVI, and module APIs.

Updated the routine signatures (docs) to IDL 9.0, ENVI 6.0, and ENVI Deep Learning 3.0.

When converting notebooks to PRO code, any markdown cells now get added in-line to the content at the main program level. This helps create code that more accurately follows the flow of what you had in your notebook (assuming not many routine definitions in the notebook cells).

When converting notebooks to PRO code, any markdown cells now have leading and training white space removed before converting to comments.

When an IDL Notebook is open, added a new, quick-access button in the top-right of the Notebook that allows you to convert your notebook to PRO code.

When an IDL Notebook is open, we migrated the "Reset IDL" and "Stop IDL" buttons to the top-right of the Notebooks view to clean up the main action area.

When IDL starts for a notebook, a notification message appears telling you which version of IDL is being used

When creating a PDF from a notebook, we no longer keep the Markdown conversion of the notebook open. The file still sticks around on disk, but we thought this would cause less confusion.

Fixed an issue where post-processing would fail with specific syntax errors and ENVI or IDL Task functions

Added a new auto-completion method for the names of ENVI and IDL tasks which will insert the appropriate names for syntax cases matching:

- `ENVITask('')` which lists all ENVI Tasks when auto-completion is triggered in the quotes

- `IDL('')` which lists all IDL Tasks when auto-completion is triggered in the quotes

- Supports single quotes, double quotes, and string literal strings

Similar to `ENVITask` and `IDLTask`, add special auto-complete cases for `call_function()` and `obj_new()`

Auto-complete for `call_function()` now shows keywords like `obj_new()` does

Go-to-definition for `call_function()` goes to the function definition if in PRO code

Hover-help for `call_function()` pulls the hover help for the function being called

We now automatically detect the type from `call_function()` if we have a known function

Fixed an edge case with types where the "any" type was not properly being detected with arrays of structures

Fixed an issue where `on_ioerror` was treated as a procedure when it should be a control statement

Fixed a typo in the problem code alias `docs-invalid-require` to correctly be `docs-invalid-required`. If you had this problem disabled, you will need to disable it again.

Fixed a typo in the problem code alias `docs-missing-arg` to correctly be `docs-missing-args`. If you had this problem disabled, you will need to disable it again.

Fixed a typo in the problem code alias `docs-missing-kw` to correctly be `docs-missing-kws`. If you had this problem disabled, you will need to disable it again.

---

Migrated the following features from "Preview Features" above:

Code style revamp! We reworked how routines, routine methods, properties, and structure names get formatted. This includes:

- Support for camel case ("camelCase") and pascal case ("PascalCase") styling. Mileage may vary here, based on the routine names, so please let us know if this doesn't look quite right or do what you expect. Some routines that start with "IDL" or "ENVI" might surprise you with the case conversion.

- New style setting called "routineMethods" so that you can indicate the styling for methods apart from normal functions or procedures

- New style setting called "structureNames" so that you can have structure names have consistent formatting.

- We also now format the structure names in inheritance statements.

- We also use structure formatting preferences when auto-completing structure names

- Routine formatting now gives you the benefit-of-the-doubt when formatting routines and routine methods. In the past, if we encountered an unknown routine, we would not change the appearance. Now, even if we don't know the class method or routine, we apply styling. Milage may vary here based on the style you use when we can't get the source information.

- New defaults:
  - Properties: camelCase

  - Routines: match definition

  - Routine methods: camelCase

  - Structure names: PascalCase

- When generating ENVI and IDL tasks, using our new case libraries, we attempt to make a pretty display name from parameter names. For example converting the keyword "my_keyword" to "My Keyword". This applied to task and parameter display names.

## 4.2.3 January 2024

Resolved an issue with the auto-complete performance improvements where auto-complete would include character-by-character auto-completions for routines and structures. For example, if you created a function called `myplot`, you would get auto complete for `m`, `my`, `myp`, etc. depending on how fast you typed.

## 4.2.2 December 2023

Resolved a performance issue with notebooks where auto-complete and hover help would take a while to return if you have been making many edits in a short amount of time

Fixed an issue with semantic tokens not showing up like they should.

Tweaked the styling for PDF generation to have output cells look a little different than input.

## 4.2.1 December 2023

Fixed an issue where logs were sharing too much information and other logs were not properly reporting

## 4.2.0 December 2023

Updated the ENVI Notebook maps to no longer show "No data available" images and, instead, zoom into the highest zoom level available for basemaps

When you create a new notebook, you are prompted to save so that we can have auto-complete, hover help, and other user interactions.

Also updated the content of the sample notebook to add a note about saving to disk in order to enable those features.

Fixed an issue where we didn't have the right paths for IDL 9.0 on Mac and included a path for ARM64 for Apple Silicon

Re-worked the way that data is moved around between the IDL Language Server and worker threads to be more efficient. Now, no representations of PRO code should be transferred between processed which will provide lower CPU usage and RAM spikes from sharing our syntax tree.

This change ensures that work that happens will occur next to the data that is needed. This should improve:

- Hover help

- Auto-complete

- Go-to definition

- Formatting PRO code

- Formatting IDL and ENVI notebooks

With this change, and if you have very large files, you should notice a dramatic difference performance. For example, the file "slicer3.pro" in the IDL lib folder used to take 4-5 seconds for hover help to appear. Now it takes ~30 milliseconds!

Considering this is a large change, please let us know if there are any noticeable differences that our tests have not captured.

While re-working our data transfer pipeline, we also made some fixes and improvements to auto-complete. There were some test gaps which have now been resolved which will:

- Fixed a problem where auto-complete for procedure methods would add properties when inside the procedure method call

- Fixed a problem where auto-complete for procedure methods would not add variables

- Fixed a problem where auto-complete for procedure methods would not add keywords

- Fixed a problem where auto-complete for methods would not functions

- Changed the logic for when we send properties, procedure methods, and function methods and made it context aware to only send things like procedure methods where they are allowed

Resolve an issue where a circular error would be reported when creating JSON

Fixed an issue where go-to-definition for a notebook cell wouldn't take you to the definition

## 4.1.2 December 2023

Change the way we extract comments to reduce memory and speed up parsing by about 10%

## 4.1.1 December 2023

Added a new preference for notebooks called "Quiet Mode" that allows you to control the IDL preference for `!quiet` when executing notebook cells.

When using ".edit" in the debug console, added a message that let's you know that a matching file was not found.

## 4.1.0 November 2023

Fixed a bug with the debugger that would fail to get information about your IDL session.

Add auto-complete within compile_opt statements! This now shows you all the compile options that are available and is smart enough to filter out compile opts that have already been specified.

Add a new option to disable reporting problems with user docs. This setting can be found under "Problem Reporting => Report Docs Problems".

Fixed an issue that incorrectly handled when a system had an odd number of CPUs and we could not create the right number of worker threads causing the language server to not start up

Added the ability to parse legacy IDL Doc style tags that use the `@tag` style approach. Not all of the same docs functionality and validation works, but the core information is brought into the language server.

- If you are using AutoDoc when formatting code, any of these legacy IDL Doc docs will automatically be migrated to the RST (i.e. new) flavor of IDL Doc. This way, if you want, you have an option to migrate to the latest and greatest doc style automatically.

- Also updated syntax highlighting to account for these docs tags

## 4.0.0 November 2023

The official release of IDL Notebooks! This is a first pass at adding notebook support for IDL (which is independent from Jupyter). We are hoping to have early adopters try it out and provide feedback on how notebooks behave. Read below to learn more or find an example IDL and ENVI Notebook directly within VSCode in the IDL sidebar.

Here are some of the features that notebooks bring:

- Notebook files should end with the extension ".idlnb" which are managed and rendered by the IDL extension.
  - Notebooks support highlighting, problem reporting, hover help, auto-complete, go-to-definition, formatting, and semantic token highlighting.

    > Pro tip: See the FORMATTING.md doc for information regarding how to format notebooks on save.

  - Basic notebook functionality for saving (including outputs and images) and restoring all works as expected

  - Notebooks embed images. If you use function or object graphics, all windows will be embedded.
    - At this time, there may be some graphics that shouldn't be grabbed (like when you run ENVI processing with the ENVI UI open)

  - Notebooks do not embed widgets.

  - Notebooks only support Markdown and IDL cell types

- When running cells, notebooks automatically start an IDL process. Notebooks provide two custom buttons for managing IDL: Reset and Stop.
  - Reset will stop and restart IDL so that it is fresh (this way you can interrupt cell execution)

  - Stop will stop the IDL process and interrupt cell execution. A new IDL session won't be launched until you run a new cell.

- Ability to run cells:
  - Cells are executed as-is and don't support debugging or interactive processes.

  - See the "Hello World" notebook for details on how cell execution works and how you can write code

  - After each cell is executed we issue a `retall` command to make sure that we are at the top-level and not stopped in a weird state

Updated the IDL and ENVI icons throughout the extension and on our github pages. This is the same icon that will be used as part of the next official release of ENVI and IDL.

We now use colored icons for file icons and added some new file associations for our ENVI within the editor. If you have a theme that doesn't look great with our icon colors, let us know!

With the new icons, updated our custom icon theme to include the new ENVI logo for key ENVI file extensions.

Added the ability to convert your IDL notebooks to PRO code! This exciting features uses intimate knowledge of IDL to break down the code in your cells and put it back together as a single PRO file.

- Any routines and non-main level program code is put together first and follows the order of the cells. Then, any main-level programs within cells or single lines of code are added as one, large main level program at the end.

- Milage may vary based on how you wrote your notebook, but it is very easy to get out your routine definitions

- Use GitHub to let us know if this should behave differently!

Expanded sidebar for notebooks with buttons for:

- Creating a new notebook

- Formatting the IDL Code in your notebook cells (shortcut for VSCode native command)

- Ability to open an example IDL Notebook

- Ability to open example ENVI Notebook

- Converting notebooks to PRO code

There's also a command added that will reset your example notebooks to what we had originally. it is called "IDL: Reset IDL and ENVI Example Notebooks'.

When automatically opening ENVI files, the text displayed adds a note about how you can disable the behavior by looking at the extension documentation.

Optimize the generation of the code outline and semantic tokens (static class references) to calculate both at the same time we are parsing a file or cell of code. This reduces extra CPU usage from retrieving complex information from our cache.

When notebooks start, we now perform an extra check to make sure we have the routines needed to function correctly. This is mainly for developers and edge-cases where you weren't provided any feedback on the startup process and wouldn't know there was a problem.

Resolved an issue where you couldn't view the output from a notebook cell in VSCode. We provided a default VSCode configuration which fixes this problem and added a new doc to the extension to capture known issues and how to solve them.

Fixed an issue where statements being sent to IDL were not executing correctly for implied print

When generating ENVI and IDL tasks, we try to make a nice display name for task and parameter names

Added auto-complete for "inherits" statements in structure definitions

Fixed an issue where we incorrectly identified main level programs in parsed PRO code that were only comments

When we parse documentation for routines, we now accept docs within routine definitions. If you have a comment block immediately following parameters, then that takes priority over comment blocks above.

## 3.2.4 October 2023

Fixed an issue where improper versions of node.js were used for the language server startup. This caused failures in the language server starting which would prevent any of the feature goodness of the language server from being accessible.

Added in a sidebar entry for notebooks

Updated cache logic to fix a potential circular JSON error when adding items to our cache

Renamed "Additional Actions" sidebar to "Quick Access" and updated the icon used

Resolve an edge case when running notebooks where a false-failure would be detected that halts notebook execution.

Fixed an issue when launching IDL on Mac where ENVI crashes because "LANG" is missing from the environment

## 3.2.3 September 2023

Re-work cancellation to handle cases where the worker threads were too busy to get the messages that work needs to be stopped. If you now use a very large file (take "slicer3.pro" from the IDL distribution) events are interrupted as expected.

This also includes a fix where false error messages would show up in the UI for work that was canceled.

Update most dependencies with changes from first re-release of the extension

Fixed a bug where the "strictarrsubs" compile option was missing from the list of valid compile options

Fixed a bug with the code sidebar icon not showing up in light themes

## 3.2.2 September 2023

Major change to the language server and worker threads to implement a cancellation framework. The ability to cancel work happens automatically for PRO files and IDL Notebooks.

This change will address performance issues where, if the code can not be parsed as quickly as you were typing, you would not get auto-complete, outlines, hover-help, semantic tokens, formatting on save, etc.

In these cases it could take 15-30 seconds for the language server to respond while it worked through a backlog of processing that was no longer relevant.

## 3.2.1 August 2023

Notebook key behavior change: If you are running one or more cells, and there is an error from IDL for any cell being executed, all pending cells are cleared and not executed. This makes sure that, if later cells depend on earlier ones, that you don't have cascading failures.

Resolve a problem with the language server where you can get into an infinite loop trying to resolve include statements in IDL when they end up including one another

Add a potential fix for always-increasing loops when doing change detection for parsed files

Fix an issue where, if you have the same folder or sub folder on IDL's path and in an open workspace, then you would get duplicate problems being reported. We now get the unique files from all folders on startup at once to resolve this.

Fixed a bug where notebook cells would sometimes process in the wrong worker thread, causing inconsistencies with things like semantic tokens.

Fixed a bug where semantic tokens (highlighting static class references) was wrong when tokens were built out of order from top down and left to right

Added a new problem code that detects when the IDL include statement creates a circular include pattern

Fixed a bug with semantic tokens in notebooks where the text would be highlighted as a semantic token in cells that don't have any semantic tokens

When you click into the outputs from an IDL notebook that is being rendered by the IDL Extension, a blue outline appears over what you have selected to match VSCode's behavior

Added logic when retrieving outputs from IDL to be more backwards compatible. As it was, you needed at least IDL 8.8.3, but it now supports pre-8.8.3 at your own risk.

## 3.2.0 August 2023

When the language server does not use a full parse, extract structure definitions. Before, this was a logic gap (and made the code faster), but they should be correctly resolved now with minimal performance hits.

- For context, using non-full parse can give a 4x improvement in performance (parse rate with 6 workers goes from 90k lines/second to 425k lines/second).

Change execution path for notebooks so cells are compiled in the same folder that a notebook lives in. This makes it much easier to load datasets that are next to the notebook (for data scientists) and mimics the behavior of PRO code. This means that, if you use "routine_dir()" or "routine_filepath()" from a notebook, it will resolve to the path that you expect.

For images, added a button that allows you to save the graphic to disk. All files saved to disk are in PNG format and come from the embedded images within the notebook file format. However, this makes it easy to generate graphics and export them from notebooks!

Added auto-complete for structure names when there are no properties or only the beginning of a name has been typed

Fixed a bug where task files and idl.json files were being processed as PRO files and reporting crazy errors

Re-worked the notebook file format to be human readable (as JSON). **Do not edit the files by hand as you risk breaking your notebooks**. This new format:

- Is pretty-printed JSON which can easily be read and is easier for git GUI applications to manage

- Has a reduced size when we embed graphics

- Uses a schema for complex output types (i.e. images, animations) with the pipes in place to have custom renderers or applets embedded in notebooks

- Normalizes line endings on save which makes sure notebooks are the same on Windows vs Linux/Mac

- Allows some transparency into the notebook format with what gets stored

- All outputs from IDL are stored as a JSON string. This is to reduce file size and improve parsing speed (future concept is embedding plots/graphs which requires data that pretty-printed JSON would make unreasonably large)

For all notebooks, we add extra catches when attempting to restore notebook outputs saved in the file. This means that we can update the way outputs are stored/processed in the future without breaking notebooks completely. You would just need to re-run cells and regenerate outputs in the format that we expect it to be.

Fix an un handled case for auto-doc with structures where we didn't add spaces after an empty structure definition (even though that is invalid for IDL).

Fixed a bug with notebooks where cells weren't cleaned up properly and you would get fake duplicate routines reported as a problem. Added tests to catch this in the future.

Fixed a bug where docs header regular expressions were being over-zealous and grabbing more than they should.

Fixed some bugs with styles of embedded graphics not appearing quite like they should when the notebooks are small.

Fixed a bug where error resolving completion would show a message about hover help

Fixed a bug where auto-complete would fail when you had fatal syntax errors in code and for/foreach loops

Fixed a bug where auto-complete in notebooks wouldn't get the code from the cell for the right auto-complete user experience

Further increase node.js timeout for edge cases where it wouldn't respond/start fast enough

Changed the formatting behavior for structures when they have line continuations.

- Before:

  ```idl
  !null = $
    {MyStruct, $
    _foo: 5}

  !null = $
    { $
    _foo: 5}
  ```

- After:

  ```idl
  !null = $
    {MyStruct, $
      _foo: 5}

  !null = $
    { $
      _foo: 5}
  ```

## 3.1.4 August 2023

For routine documentation, add button "Open Examples in Notebook" Which opens the routine, the description, and likely code examples as runnable notebook cells

- If there are no code block examples for the routine you are hovered over, no notebook will appear

- By default, the notebook opens to the side. If you have one editor group open, a new one is created to the right.

- If more than one editor group is open, we open to the left or the right of the active editor, depending on which editor is active (this makes sure we don't keep opening new tabs)

Resolved an issue where problems were not being synced when no workspaces were open in VSCode and added tests to verify they are sent.

Normalized language server events to all wait for startup before they process requests from VSCode

Get framework for supporting notebook cells in language server with first pass at same language server methods for PRO files and notebooks

Re-work the ENVI and IDL documentation parse logic to use "Online Docs" instead of the routine name and a link for the web-version of documentation

Use better practices when normalizing code from docs. We now auto-fix problems so that compile-opt idl2 and other best-practices are always present

Fixed a problem when running notebook cells that would cause them to fail executing when the .idl sub-folder we use wasn't present and added tests for it

Fixed a bug and added tests for an issue where non-standard docs blocks would continue to be indented after every save. We now use the intent level of the first non-empty line in docs as where it starts and use that to normalize the indentation.

Fixed auto-complete sending keywords in a few scenarios where it shouldn't and added tests

When checking for node.js, increase timeout from 100 to 250 ms

Resolve an issue with the newly added token cache where all problems were not reported to the user when you changed your path after opening VSCode

## 3.1.3 July 2023

Fix bug where, if you had a function or procedure without a name, parsing would occasionally break and cause a bad state for the language server

Change order of some language server startup events

Indicate we are done parsing before we sync problems with the VSCode UI

Add in some manual cleanup checks for main language server process to reduce memory growth over time

Every 5 minutes, the language server runs garbage collection in an attempt to reduce memory usage and logs approximate memory used in mb to help logging/track over time

Update bundled documentation for ENVI and IDL routines to look nicer and give better visual experience for routines with keywords

Change the way we check for node.js to try and work around a hang on extension start

## 3.1.2 July 2023

Attempt to fix likely hang when detecting node.js to use for the language server

## 3.1.1 July 2023

Fix likely bug with docs parsing without full parse language server setting

Tweak file discovery process to use a single glob pattern and search once instead of 5+ times for each kind of file to try and address performance issues

Add more debug information on language server startup to tell us how long it takes to do each part of workspace indexing, including discovering files

In case some of our messages with worker threads are slowing down overall performance, add some optimizations for message sending to only serialize messages a single time

## 3.1.0 July 2023

Fixed an issue where garbage collection was not turning on and caused out-of-memory errors which led to language server crashes

Added a cache to reduce memory usage for worker threads (large workspaces with 300+ files should use about 50% less RAM). Coincidentally this also improved performance as well.

On startup, a new log statement prints to show the state of garbage collection: `idl-lsp info Garbage collection enabled: true`

Improved the on-enter commands that automatically continue comment blocks as you type within them. They were close, but not quite there are some rules conflicted with one another so they didn't work right.

Fixed a major performance issue when doing a quick parse of PRO code. For almost 8000 files on a developer machine, we went from 13 seconds down to 3 with a parse rate of 650k lines/second!

For quick parsing, we now also extract docs for your code to give a better hover help and auto-complete user experience with a low impact to performance.

Fixed a bug where the IDL icon was pointing to the wrong file for light themes

Added a new button to the IDL sidebar which allows you to easily specify the location of IDL without needing to rummage through the command palette

Fixed some import bugs if you have an older version of node.js on your path where "performance" was undefined.

## 3.0.6 - July 2023

Improved message when language server crashes and a button that opens documentation for workarounds for the memory problem

Fixed a problem where we don't properly detect `node.js` on non-Windows platforms

Fixed a problem where the docs file wasn't being included

Add new preferences for tracking session history! This includes several new features:

- A new output channel that captures the input and output from your IDL sessions (i.e. `print, 42` and the text `42`). This output channel is called "IDL: Session History"

- A system to also write all input and output to a file on disk. You can control:
  - If we write a file on disk or not

  - The folder (default value is `${.idl}` which is the path to your `.idl` folder in your home location with a `vscode` subdirectory)

  - The name of the file (the extension of ".idllog" gives syntax highlighting when open for improved readability)

  - Size limit for the file which is truncated on start of the language server if it exceeds our limit.

  - If we always clear (truncate) the contents of the file when IDL starts

Add basic variable substitution for the environment preference and the folder for tracking history.

- This is added as a new link in the docs that is included with the extension

## 3.0.4 - July 2023

When `compile_opt` is not present with idl2, idl3, or strictarr, delineate between function calls and indexing with parentheses. It won't parse 100% correctly, but it allows us to identify and fix parentheses.

- New error code (105 with alias "illegal-var-index")

- Automatically gets fixed when formatting if you have auto-fix enabled (true by default)

## 3.0.3 - July 2023

Expose ability to set environment variables for the IDL process that appears in the debug console

## 3.0.2 - July 2023

Fixed a bug with documentation being generated when using the VSCode UI

When executing batch files, wrap the path in quotes like compile

When told to start a session of IDL, add button that will let you start IDL from the dialog that appears

## 3.0.1 - July 2023

Fix badge URLs now that the extension is live

## 3.0.0 - July 2023

- Added a new theme "Neon IDL" with some fun, neon colors for syntax and the VSCode interface!

- Re-swizzed the "Retro IDL" and "Novus IDL" themes. Retro IDL should look much better than it did with colors that pop a little more.

- Checks for common syntax errors and provides feedback based on what is found.

- Outline for PRO code has been updated to include different icons based on methods vs standard routines and also captures the main level program start.

- Completely revamped syntax highlighting that highlights based on your syntax. It is a great visual way to see where you have syntax problems as highlighting will dramatically change based on what expressions are allowed to be found or not.
  - Additionally, see the file `docs/extension/CUSTOMIZING_THEMES.md` for the TextMate scopes used for IDL which you can customize to look how you want in any theme.

- Added a new file icon theme that adds a new IDL icon for light and dark modes.
  - Supports .pro and .sav files

  - This icon theme is an extension of the default file icon theme that ships with VSCode.

  - On startup, IDL will ask if you want to switch to this if not the default theme.
    - A new preference has also been added to not ask about this again

  - Every time the extension is built, we automatically fetch the latest version of the default icon theme to stay up-to-date

- Fixed a bug with hover help no longer working

- Hover help for internal (i.e. core IDL or ENVI routines) has been completely redesigned and includes examples and content from the IDL, ENVI, and module docs

- For internal hover-help, we also support embedding images within the help. If you don't have IDL installed, or the required module that the help comes from, we use the hosted links to docs from our website so that all extension users have an opportunity to experience the docs.

- For internal routines, any links to other content/pages also work and transfer you to our docs website.

- Revamped auto-complete that is now context aware of your current cursor location and the code around it. This helps provide streamlined and smaller lists of auto-complete items.

- The results from auto-complete now have smart sorting text applied. There general order is:
  - Variables

  - Properties

  - User procedures, functions, or methods depending on context

  - Internal procedures, functions, or methods depending on context

- Code blocks in hover help, as long as they are valid IDL code without syntax errors, all have consistent formatting applied for a more normalized experience viewing example IDL code. The formatting also lines up with modern IDL styling.

- Updated the out-of-the-box routine lookup for IDL 8.8.2 and ENVI 5.6.2 and updated them to follow the new patterns for internal routine storage/docs

- Full support for user documentation using the IDL Doc style
  - This provides complete feedback for your documentation and help guide you to creating consistent and correct docs to make your code easier for others to understand

  - These docs follow through to hover help for user-defined routines and variables

  - For variables, simply add a "+" after a single line comment just before a variable gets defined and it will show up as docs

  - The documentation for arguments and keywords will also fall-through to the internal references inside of procedures and functions

  - User created documentation will show up as hover help

  - For IDL Doc formatted docs, custom hover help for key parts of the documentation.

  - Syntax highlighting that makes IDL Doc formatted docs pop out and much easier to read compared to a block of comments.

- Go-to definition not supports variables inside of routines

- Enhanced features for debugging:
  - Each time a debug session of IDL starts, it sets the `IDL_PROMPT` environment variable to reset the prompt back to `IDL> `. This is to help ensure stability because the extension does not support prompts other than `IDL> ` or `ENVI> `. If your prompt does change, then you can stop and restart the debug session of IDL which will update the preference back to default.

  - No extra spaces for every command that runs

  - When not on Windows, the pause button works and correctly interrupts execution.

  - A new Status Bar indicator to easily start IDL and/or see when IDL is busy and executing something

  - Added support for `.edit` and `.compile` to open PRO files automatically like the IDL Workbench

  - Resolved an issue where, when using IDL on Mac or linux, the IDL_DIR environment variable was not set which broke IDL's search path.

  - Running a file now checks for main level programs, procedures, and functions. After compiling the file, we check for, and execute, in that order of detected routines. There will be some goofiness if we change a procedure to a function and don't reset the IDL session, otherwise it works great.

- IDL WebView no longer tries to download material icons from the internet and they are packaged with the web app.

- Cleaned up extension configuration to remove unused preferences

- Alert configuration uses callbacks to make it easy to get additional information or help with problems that appear. Specifically:
  - Problem files can be opened from the dialogs that appear

  - If IDL is not found, and you try to start a session, you can click a button on the dialog to pick the folder where IDL lives.

- Developer changes:
  - Migrated source code to NX for nice, monorepo management and reorganized most of the code. A majority of the features/functionality live in the "libs" folder for easier addition of unit tests and it allows for sharing code between client and server applications.

  - Updated all dependencies to the latest major versions (as of 4/30/2022), including the latest VSCode extension API which is mostly new/separate packages for functionality.

  - The package.json file is now generated programmatically and verified for errors with missing images, translations, and always uses the commands that should be configured within the application. This additional complexity helps add a layer of automation to manage the package.json file which can get complicated with a lot of features.

  - Improved alignment of printed output for the extension logging and dramatically simplified internal code for how logging is managed

  - Basic developer docs for all components of extension

  - Refactored code for hover help and go-to definition to use the new, internal token index

- Listen for and nicely close IDL when "exit" is typed as a command in the debug console. Key behavior: when you type `exit` into VSCode, it will not execute **any** statements and simply stop the interpreter. This is to avoid the pop up telling you that IDL has crashed.

- Properly handle multiple commands that are executed in the debug console and join all statements with "&" (IDL's line separator character). This still limits you to executing single-line statements (i.e. no block statements with "begin" or "end"), but handles cases where you can write statements with line continuations all at once.

- VSCode now will attempt to automatically indent your code using expressions like "pro", "function", and "begin".
  - Note that this functionality is limited because of VSCode. For this to work, your control statements need to be all upper case or all lower case. No mix and match.

  - The rules also attempt to be helpful and indent inside of arrays, parentheses, and structures.

- New and improved syntax highlighting following some patterns that VSCode uses for languages. It now:
  - Uses YAML as the source which makes it 1/3 to 1/2 the original size as plist XML

  - Allows for comments to elaborate on why an expression might be the way that it is

  - Dramatically easier to read and write

  - Allows for the use of variables to add re-usable regular expressions for tokens which minimizes user-error when programming

  - Takes the modern, and correct, approach of using recursion to attempt to define what tokens/children are or are not allowed

  - This means that, as a developer, you should see or not see syntax highlighting based on your code being correct or not
    - For example, nested routine definitions are not allowed and now not highlighted

- Properly include licenses, copyrights, and credits for third party dependencies used in the source code of the extension.

- For developers, syntax tree tokens have overloads for hover help to allow for custom experiences outside of the global (i.e. routine defs) and local (i.e. variables) hover help.

- Two entry points for automatically initializing "idl.json" files for users.
  - First, we will check each workspace that you open and, if there is no "idl.json" file, then you will get an automated message asking you if you want to create one. On a workspace-by-workspace level, you can disable these messages if they get annoying.

  - There is an entry in the IDL tab of the sidebar that will let you manually create an "idl.json" file for any open workspace, provided it does not already have one in it.

## 2.0.0 - 2020-01-14

Lots of exciting changes!

- DEBUGGING!
  - (Mostly) Full debugging just like in the IDL workbench

  - Pausing doesn't work, but breakpoints, stops, and all of the other commands that you expect from the IDL Workbench are here.

  - Custom buttons to compile files, reset the IDL session, and "Run" a file (just like the "Run" button in the IDL Workbench).

- Terminal Commands
  - Separate from debugging, these allow you to run IDL in the VSCode terminal window without interactive debugging functionality

- Profiling!
  - Not as slick as the IDL Workbench, but the same style of functionality. Use the IDL View or commands to start and stop profiling.

- Preferences
  - Basic preferences to help out with debugging

- Themes! Feeling retro? Check out the `Retro IDL` theme. In the mood for a modern, dark theme? Experience IDL syntax highlighting with the `Novus IDL` color theme. See the **Credits** section of the readme for the original source of the themes.
  - If you feel like customizing the IDL themes, check out the theme JSON files. The IDL tokens are all at the top and it is pretty easy to customize the way PRO code appears. Pro tip: if you do this, VSCode does a live-reload so you can see your changes instantly!

- Code refactor. Not as exciting, but we have a good number of _major_ changes to the way the code in the repository is written:
  - TSLint (although it will soon be deprecated) and steps for getting able to contribute

  - Prettier and TSLint integrated into the node scripts prior to packaging to force the code to have the same style

  - All files have been adjusted according to prettier and TSLint

- Syntax highlighting
  - When pairing the themes with this extension, there were a few bugs fixed with the colors not appearing right based on your color theme.

  - There is separation in color between functions, procedures, function methods, and procedure methods. There is no delineation between user defined and internal routines at this point. The highlighting also extends to where they are defined in PRO code.

- Tree view
  - New tabs and buttons for executing additional commands by clicking n buttons

  - Some updated icons as well

- Webview
  - A custom view that can be used to display any information we need.

  - Follows most of the best practices for the webview, including state management. It will remember where it last left off, even between closing and opening sessions.

- Support for internationalization (i18n)
  - For client (ext) and webview as well. All new code should be written to support i18n so that we will always be covered.

  - Custom workflow for generating the files needed for i18n which is simple, used for the whole extension, and error-proofs users from having missing JSON key/value pairs or typos with JSON keys.

- Logging
  - Proper extension logging when not in debug mode.

  - Error messages prompt the user by default to view logs.

- Additional Development Updates:
  - Migration to webpack for the extension client

  - Total extension size is about 1.2 MB with 73 files, most of which are images and necessary files for the language!

  - As new folders have been added, migrated all content specific for the language to the `language` folder to keep things more organized.

- Workspaces:
  - Properly listen for files being added and removed from workspace

  - Fixed a _major_ bug where the glob library used for file searching would exceed the call stack and we wouldn't have our true intellisense.

- Support for `todo` statements if they follow the form of:
  - `; TODO: some note here` where the actual `TODO` can be upper or lower case

## [1.7.0] - 2019

Added commands for the buttons added to the sidebar

Enhanced the way that IDL is auto-detected on Mac + Linux by checking IDL_DIR (from idl_setup.sh in the install location)

## [1.6.1] - 2019-10-05

Fixed a bug with problem detection that didn't properly clear

Updated dependencies to VSCode 1.38

## [1.6.0] - 2019-09-03

Small syntax fix for control statements in keywords

New feature with hover help for built-in routines in IDL. Returns first match found if the names are the same as the symbol being extracted.

Hover help returns markdown with link to the official docs for built-in routines

Logic for detecting symbols for hover and auto-complete

- Aware of function, procedure, and method

- Completion results are then returned based on what symbol is extracted, so we have situational-appropriate results. For example, function auto-completes when we have a `(` in our name or an equal sign on the left hand side. This also helps speed things up.

- Added in all ENVI + IDL object methods, so that is why we needed search filtering. Our total went from about 1300 to 4000 docs entries

- Refactored the storage and addition of symbols for user-defined routines for faster access and easier cleanup when closing documents

## [1.5.5] - 2019-09-01

These features are mostly development updates and not super exciting, new features.

Server: abstracted providers/helpers and wrapped in single API for being able to test

Added testing to the extension:

    - Use mocha for testing the extension **client**

    - Use AVA for testing the extension **server**

    - NPM script from main folder to run all tests

When publishing/packaging the extension, unit tests are automatically executed which also builds the extension.

    - **BREAKING CHANGE FOR DEVELOPMENT:** You can no longer publish from a terminal in vscode and no terminals can be active. This is because of the vscode examples followed for how tests are executed.

Bundle size is about 700kb compared to previous size of 2.8mb.

    - Number of files is ~160 compared to ~1k

    - Reductions came from using `@types/vscode` instead of `vscode`and manually excluded some node modules used just for development.

Linting with prettier added back in

    - **BREAKING CHANGE FOR DEVELOPMENT**: Required VSCode and the [Prettier - Code Formatter](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode) extension. Settings are saved in this repository.

## [1.5.4] - 2019-08-29

Fixed regex for variables, it was picking up multi-line statements.

## [1.5.3] - 2019-08-27

Auto complete for variables in-file and all routines that have been discovered for your instance of VScode (from workspace and files you have opened)

Fix for incorrect syntax highlighting of the control statement `end`

Enhanced (and fixed) go-to definitions for functions, procedures, and methods (procedure and function)

## [1.5.2] - 2019-08-25

Corrected the way to add syntax for IDL + ENVI tasks, ENVI style sheets, and ENVI modeler files.

Added basic task schema validation for:

- ENVI Tasks before ENVI 5.3

- ENVI Tasks after ENVI 5.3

- IDL Tasks, which were introduced in IDL 8.5.2

## [1.5.1] - 2019-08-23

Webpacked the language server to reduce files by about 50% and size to 3.3 MB from about 5 MB

## [1.5.0] - 2019-08-23

Added an initial IDL language server for more features. It contains capabilities for:

- Searching through symbols (procedure/function/method definitions) with VScode's symbol searching

- Support for finding routine definitions in a workspace

- Go-to definitions for routines

- Auto-complete for built-in IDL routines when typing procedures or functions out

- Duplicate routine definition detection for files open in VSCode or the workspace, not for IDL's search path

- Duplicate routine definition detection against documented ENVI + IDL routines

- Simple controls for starting a basic IDL Console window with the ability to compile, run, and stop executing IDL code. There is no debugging, but it is better than nothing!

## [1.4.1] - 2019-05-16

Bump required vscode version to 1.33.0 to resolve security vulnerabilities.

## [1.3.0] - 2018-04-11

Added new package to package.json for adding contributors. Updated the readme and added attribution to Mike Galloy, Chris Torrence, and Zach Norman.

A lot of changes have been made to improve the colorization of IDL's procedures which are challenging to delineate from standard text. In general here are the changes that have been made:

- Added a "test" file with many sample cases for easy comparison when testing the syntax highlighting. Any problems are at the top of the file, everything else is a reference for what things should look like.

- Procedures now highlight correctly when you have single-line if statements of the form `if (this) then print, 'that'`. Does **not** work if you have a line continuation after the `then` statement.

- Added code for line continuations to prevent false positive procedures from being highlighted. This requires you to indent the next line (as you should anyways) otherwise the rest of your file is highlighted incorrectly. With this change, properties are not colored correctly on the next line. Not sure why this is happening, I'm guessing another group is grabbing the text and preventing the highlighting, but this is better than highlighting too much. Holding off on exposing this as it has the potential to cause more problems than it solves.

- Some of the procedure captures have been consolidated and simplified.

- New groups have been added in the tmLanguage file for braces, switch-case, and line continuations. See the note on line continuations above.

- With the new capture groups, structure tag names have been limited to braces.

- With the new capture groups, there is special syntax to highlight procedures and procedure methods correctly inside switch or case blocks.

- Fix with properties highlighting correctly in elvis operators, i.e. `(this) ? something.that : this.that`

- Snippets have been improved and organized (may have been snuck into the last release)

- Added the all-contributors NPM package to the package.json file for adding a nice attribution section to the README as other people contribute.

## [1.1.0] - 2018-04-02

- Organized and restructured the language file

- Registered the `;` as the comment character for IDL and VSCode's auto-comment feature now works as expected.

- The syntax highlighting is now generic and will highlight any function, procedure, function method, or procedure method accordingly.

- Structure/object properties are highlighted when setting/getting, including those on system variables.

- Structure names and `inherits` keys have their own styling.

- Structure tag names have their own styling

- Executive commands are styled

- All system variables now highlight correctly.

- There is code for colorizing structure tag names, but it has too many false positives when accessing arrays with syntax like `arr[start:finish]` so it has been commented out.

- .task files are now colored as JSON thanks to [VSCode](https://github.com/Microsoft/vscode-JSON.tmLanguage)

## [1.0.0] - 2018-01-08

- Initial release

- Includes snippets and idl.tmLanguage from Mike Galloy
