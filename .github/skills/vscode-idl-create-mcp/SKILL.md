---
name: vscode-idl-create-mcp
description: 'Create a boilerplate new MCP tool that sets up the right inputs and outputs'
disable-model-invocation: true
---
Your goal is to create the boilerplate code for a new MCP tool in this code base.

## Naming and Description Conventions

Follow these when defining the tool name, parameters (both the zod schema and the `MCPToolParams_*` type), and descriptions so new tools match the existing ones.

**Tool names**

- Lowercase kebab-case, verb first: `run-idl-file`, `search-for-files`, `get-envi-tool-parameters`
- Use the same name in `MCP_TOOL_LOOKUP`, translations, instruction files, skills, and cross-references in descriptions (reference other tools with `MCP_TOOL_LOOKUP.*`, not hard-coded strings)

**Parameter names**

- camelCase for every parameter (`filePath`, `folderPath`, `automaticZoom`). No snake_case, and don't prefix with the tool name. Exception: the ENVI Modeler tool still uses snake_case (`output_path`, `task_name`, and so on) and is pending a rename, so do not copy it
- Paths on disk: `filePath` for a file and `folderPath` for a folder. Do not use `uri`, `file`, `folder`, or `path`, because they are ambiguous and can be confused with URIs
- When a tool takes several of the same kind of thing, use a plural noun (`datasets`)
- The name of the thing a tool creates or saves is `name` (not `workflowName`, `toolName`, and so on). Use the more specific name only to refer to a different tool or item
- Booleans read as an option (`recursive`), not a question
- Pass-through values that are not LLM-facing (internal fields such as `MCPToolParams_RunENVITool.uri`) should not appear in the zod schema
- Keys that map to an external file format (for example ENVI's `.model` output keys) keep the format's own casing; convert at the boundary

**Descriptions**

- Start with a single sentence saying what the tool does, then say when to use it and when to use a different tool (name the other tool)
- Write "ENVI Tool" (not "ENVI Task" or "capability") and "IDL" / "ENVI" consistently
- Every parameter gets a `.describe()` that states what it is, its format (absolute path, JSON string, and so on), its default if optional, and an example when the format is not obvious
- Only say what the tool actually does. State return values and side effects (opens ENVI, replaces a list, fails if a file exists) and don't mention options that are not exposed
- Keep wording consistent with the instruction files in `resources/agents/instructions`. When you add or rename a tool or parameter, update `idl.instructions.md` / `envi.instructions.md` and any skill in `resources/agents/skills` that references it, plus the tests in `apps/test/client/src/tests/mcp/tools`

## Getting Started

1. Get the name of the tool

2. Ask if the MCP tool will invoke ENVI or IDL and follow the relevant steps below

### Steps for ENVI and IDL

3. Create the type definitions:

For a tool named "My MCP Tool" we will create a new file in "libs\types\mcp\src\lib\idl" that should be named "mcp-tool-my-mcp-tool.interface.ts" 

Initialize the file with this content (replace names with tool names):

```typescript
import { IMCPToolIDL_BaseResponse } from '../mcp-base-response.interface';

/**
 * My MCP Tool
 */
export type MCPTool_MyMCPTool = 'my-mcp-tool';

/**
 * Parameters for My MCP Tool
 * 
 * @TODO
 */
export interface MCPToolParams_MyMCPTool {
}

/**
 * Response for My MCP Tool
 * 
 * @TODO
 */
export interface MCPToolResponse_MyMCPTool
  extends IMCPToolIDL_BaseResponse {
  /** Output from IDL */
  idlOutput?: string;
}
```

Add the new type to the export in "libs\types\mcp\src\index.ts"

4. Update the union types and union parameter types in "libs\types\mcp\src\lib\mcp-tools-idl.interface.ts" (make changes alphabetically)

Add type type from step 3 to the union type "MCPTools_IDL"

Add a new conditional type to MCPToolParams_IDL with the input parameters from step 3.

Add a new conditional type to MCPToolResponse_IDL with the output parameters from step 3.

### Steps for No ENVI and IDL

For a tool named "My MCP Tool" we will create a new file, the file should be named "mcp-tool-my-mcp-tool.interface.ts" 

For a tool named "My MCP Tool" we will create a new file in "libs\types\mcp\src\lib\http" that should be named "mcp-tool-my-mcp-tool.interface.ts" 

Initialize the file with this content (replace names with tool names):

```typescript
/**
 * My MCP Tool
 */
export type MCPTool_MyMCPTool = 'my-mcp-tool';

/**
 * Parameters for My MCP Tool
 * 
 * @TODO
 */
export interface MCPToolParams_MyMCPTool {
}
```

Add the new type to the export in "libs\types\mcp\src\index.ts"

4. Update the union types and union parameter types in "libs\types\mcp\src\lib\mcp-tools-http.interface.ts" (make changes alphabetically)

Add type type from step 3 to the union type "MCPTools_HTTP"

Add a new conditional type to MCPToolParams_HTTP with the input parameters from step 3.

## Updating Lookup Constant

5. Following the pattern used for the key-value pair names, add a new entry to the interface IMCPToolLookup in "libs\types\mcp\src\lib\mcp-tools.interface.ts"

Also add the entry to the exported constant "MCP_TOOL_LOOKUP"

## Updating Translations

6. Add a new translation for the tool in "libs\translation\src\lib\languages\mcp-tool-names.interface.en.ts"

This should be the name asked for originally or you can follow the pattern of the other tool names

## Create Tool for the MCP Server

7. Create a boilerplate tool that follows the pattern "register-mcp-tool-my-mcp-tool.ts" (Ex: the MCP tool in this case is called "My MCP Tool")

The location of this tool depends on a few things:

- If the tool uses ENVI, create it in "libs\mcp\server-tools\src\lib\tools\envi"

- If the tool uses IDL, create it in "libs\mcp\server-tools\src\lib\tools\idl"

- If the tool requires the IDL for VSCode Language Server (ask the user if you don't know), create it in "libs\mcp\language-server\src\lib"

- If none of the above are true, create the file in "libs\mcp\server-tools\src\lib\tools"

8. Populate the file with a boilerplate MCP tool

### For an ENVI and IDL MCP Tool

Note: If the tool calls ENVI and returns dehydrated parameters, then you need to include a call to FixENVIFactory from the '@idl/mcp/envi-to-mcp' lib to normalize an object properties.

```typescript
import { MCPServer } from '@idl/mcp/server';
import { IDL_TRANSLATION } from '@idl/translation';
import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';
import { z } from 'zod';

/**
 * Registers My MCP Tool
 */
export function RegisterMCPTool_MyMCPTool(
  server: MCPServer,
) {
  server.registerTool(
    MCP_TOOL_LOOKUP.MY_MCP_TOOL,
    {
      title: IDL_TRANSLATION.mcp.tools.displayNames[MCP_TOOL_LOOKUP.MY_MCP_TOOL],
      description:
        "Description of My MCP Tool",
      inputSchema: {
        myflag: z.boolean().describe('Boilerplate input parameter')
      },
    },
    async (id, {myFlag}) => {
      // send request
      const resp = await server.sendIDLRequest(
        id,
        MCP_TOOL_LOOKUP.MY_MCP_TOOL,
        { myFlag }
      );

      return {
        isError: !resp.success,
        content: [
          {
            type: 'text',
            text: JSON.stringify(resp),
          },
        ],
      };
    }
  );
}
```

### For an MCP Tool that Doesn't use ENVI or IDL

```typescript
import { MCPServer } from '@idl/mcp/server';
import { IDL_TRANSLATION } from '@idl/translation';
import { MCP_TOOL_LOOKUP } from '@idl/types/mcp';
import { z } from 'zod';

/**
 * Registers My MCP Tool
 */
export function RegisterMCPTool_MyMCPTool(
  server: MCPServer,
) {
  server.registerTool(
    MCP_TOOL_LOOKUP.MY_MCP_TOOL,
    {
      title: IDL_TRANSLATION.mcp.tools.displayNames[MCP_TOOL_LOOKUP.MY_MCP_TOOL],
      description:
        "Description of My MCP Tool",
      inputSchema: {
        myflag: z.boolean().describe('Boilerplate input parameter')
      },
    },
    async (id) => {

      return {
        isError: !resp.success,
        content: [
          {
            type: 'text',
            text: 'Hellp world!',
          },
        ],
      };
    }
  );
}
```

## Adding a tool runner for tools that need ENVI or IDL

Only follow this section if the MCP tool uses ENVI or IDL.

9. Create the tool runner following the pattern "run-mcp-tool-my-mcp-tool.ts" (for a tool named "My MCP Tool"). Runners are independent of VS Code and work with any `IIDLMCPExecutionBackend`.

Here's the libraries for each:

- IDL tools: `libs\mcp\idl\src\lib`
- ENVI tools: `libs\mcp\envi\src\lib`

Create a file named `run-mcp-tool-my-mcp-tool.ts` (following the `run-mcp-tool-` prefix convention) in the right library and export a function with the `RunMCPTool_` prefix:

```typescript
import { IDL_TRANSLATION } from '@idl/translation';
import {
  IIDLMCPExecutionBackend,
  MCPProgressCallback,
  MCPTool_MyMCPTool,
  MCPToolParams,
  MCPToolResponse,
} from '@idl/types/mcp';

/**
 * Core logic for My MCP Tool.
 *
 * Independent of VS Code — works with any `IIDLMCPExecutionBackend`.
 */
export async function RunMCPTool_MyMCPTool(
  backend: IIDLMCPExecutionBackend,
  params: MCPToolParams<MCPTool_MyMCPTool>,
  onProgress?: MCPProgressCallback,
): Promise<MCPToolResponse<MCPTool_MyMCPTool>> {
  onProgress?.('Starting IDL');

  const started = await backend.start(false);

  if (!started.started) {
    return { success: false, result: { err: started?.reason || 'Failed to start' } };
  }

  if (!backend.verifyIDLVersion()) {
    return {
      success: false,
      result: { err: IDL_TRANSLATION.mcp.errors.badIDLVersion },
    };
  }

  /**
   * @TODO add logic
   */

  return await backend.evaluateENVICommand<MCPTool_MyMCPTool>(
    `agent_myMCPTool, '${JSON.stringify(params)}'`,
  );
}
```

Add the new export to the library's `src/index.ts` barrel file.

10. In the `runMCPTool` method for these files, add a new entry that calls the function created above:

- `libs\mcp\idl-machine\src\lib\idl-machine-execution-backend.ts`
- `libs\vscode\mcp\src\lib\tools\vscode-mcp-execution-backend.ts`

## Adding Integration Tests

For tool testing, all MCP tool tests live in "apps/test/client/src/tests/mcp/tools".

In this folder you will find three sub-directories:

- envi: for ENVI-based MCP tools
- general: for general MCP tools that don't require ENVI or IDL
- idl: for IDL-based MCP tools

Create a new file following "mcp-test-tool-name.ts" (tool-name comes from the naming convention used above).

Use this code as a template and update to match the input/output parameters returned by the tool:


```typescript
import { CleanIDLOutput } from '@idl/idl/idl-interaction-manager';
import {
  MCP_TOOL_LOOKUP,
  MCPTool_ExecuteIDLCode,
  MCPToolResponse_IDL,
} from '@idl/types/mcp';
import expect from 'expect';

import { RunnerFunction } from '../../../runner.interface';
import { CallMCPTool } from '../../helpers/call-mcp-tool';

/**
 * Makes sure we can start IDL through MCP
 */
export const RunMCPTestExecuteIDLCode: RunnerFunction = async (init) => {
  /**
   * Run code that completes
   */
  const result = await CallMCPTool(MCP_TOOL_LOOKUP.EXECUTE_IDL_CODE, {
    code: `print, 'foo'`,
  });

  // make sure the tool runs
  expect(result.isError).toBeFalsy();

  // verify we started
  expect(init.debug.adapter.isStarted()).toBeTruthy();

  // parse result
  const parsed = JSON.parse(
    result.content[0].text,
  ) as MCPToolResponse_IDL<MCPTool_ExecuteIDLCode>;

  // make sure we have "foo" as the cleaned text
  expect(CleanIDLOutput(parsed.idlOutput)).toEqual('foo');
};
```

Then, register the tool in the matching `_mcp-test-runner-{generic,idl,envi}.ts` file in "apps/test/client/src/tests/mcp/"