# MCP: Agents Server

Standalone agents server

## Agent selection and administrative inventory

Chat and tool discovery use the current `agent.mcp` settings. Instruction IDs,
skills, MCP tools and ENVI tools have independent lists. Matching ignores case
and surrounding whitespace. An empty whitelist permits all otherwise eligible
items; a blacklist always takes precedence.

For example, these settings let chat select `idl` but not `envi`:

```json
{
  "instructionsWhitelist": ["idl", "envi"],
  "instructionsBlacklist": [" ENVI "]
}
```

`GET /api/chat/instructions` omits `envi`, while
`GET /api/config/list/agent-instructions` still shows it with `enabled: false`.
If nothing is selectable, chat returns an empty options array and an empty
default string. No custom instruction text is added except instructions
explicitly required by the host.

## Deferred MCP toolsets

Agent-server conversations initially expose only the `core` MCP tools and a
custom `load-toolset` tool. The configured Copilot built-ins and custom todo tools
remain available. This does not change the shared MCP endpoint or tool discovery
for external MCP clients.

| Toolset                                               | Tools                                                                                                                                                                                                                                                |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `core` (always available, subject to MCP tool policy) | `list-skills`, `get-skill`, `load-toolset`, `run-idl-code`, `get-idl-state`, `search-for-routine`, `get-routine-docs`, `control-idl-and-envi-session`, `search-for-files`, `create-folder`, `list-all-resources`, `search-resources`, `get-resource` |
| `dataset-inspection`                                  | `query-dataset-with-envi`                                                                                                                                                                                                                            |
| `envi-display`                                        | `open-datasets-in-envi`, `take-envi-screenshot`                                                                                                                                                                                                      |
| `envi-processing`                                     | `list-envi-tools`, `get-envi-tool-parameters`, `run-envi-tool`                                                                                                                                                                                       |
| `modeler`                                             | `create-envi-modeler-workflow`; also loads `envi-processing`                                                                                                                                                                                         |
| `skill-authoring`                                     | `save-skill`                                                                                                                                                                                                                                         |
| `idl-dev`                                             | `control-idl-debugger`, `query-idl-session`, `run-idl-file`, `create-idl-notebook`                                                                                                                                                                   |

Call `load-toolset` with, for example, `{"toolset":"dataset-inspection"}`.
The loader updates the conversation's Copilot SDK tool allow-list before
returning, making the new schemas available on the next model request, including
within the current turn. Tools stay loaded for that conversation; repeated loads
are harmless. Successful loads are restored from the SDK event history when a
conversation resumes after eviction or a server restart.

The SDK can query the full catalogue permitted by the MCP request's policy.
Deferral controls which schemas are sent to the model, not server-side
registration or connection setup. Existing MCP whitelists and blacklists still
apply: the loader reports excluded tools and fails if a requested group or a
dependency has no permitted tools. Loading a group neither executes its tools nor
changes their permissions.

See the [MCP callback contract](../server/README.md#tool-callbacks) for
dispatch checks, cancellation and shared IDL state.

## Tool-call log

Tool-call logging is **off by default**. Set `IDL_AGENT_TOOL_LOG_ENABLED=true`
before starting the server or worker to enable it. Unset the variable or set
it to `false` and restart to stop logging. Setting `IDL_AGENT_TOOL_LOG` alone
does not enable logging.

When enabled, each agent chat tool invocation appends one JSON line containing
`timestamp` and the raw `tool` name. Repeated calls are recorded separately, including built-in,
custom, and MCP tools. Calls are recorded when they start, even if they later
fail. No arguments, results, prompts, or credentials are recorded.

The standalone server writes to `~/.idl/agents/tool-calls.jsonl` unless you set
`IDL_AGENT_TOOL_LOG` to an absolute filename before starting the server.
The desktop launcher supplies `<userData>/tool-calls.jsonl` when it starts a
worker. Attaching to an already running server does not change its log path.
The first tool call creates the file; later calls append without rotation.
