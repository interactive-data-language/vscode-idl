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

ENVI task lists control task discovery through `list-envi-tools`, parameter
lookup and execution. They do not filter `search-for-routine` or
`get-routine-docs`: when those MCP tools are enabled, users can research
and write code for tasks that the agent cannot run.

## Session ownership

`AgentManager.resolve()` selects the default agent. Internally, callers can
also resolve a stable agent ID. An unknown ID fails rather than falling back.
The current HTTP routes still use the single configured agent.

A conversation belongs to **(agent ID, client session ID)**. For example,
two agents can both run conversation `42`. Each has its own history, loaded
toolsets, to-do updates and cancellation. Changing the default changes which
agent an omitted selection resolves to; it does not transfer history.

The original agent has the stable ID `default` and retains its existing SDK
session IDs. Other agents use encoded IDs in a separate SDK directory.
The `idl-agent-` prefix is reserved; clients should send their own conversation
IDs, never SDK IDs. After idle eviction or restart, successful toolset loads
are replayed only if their dependencies remain available under current policy.

Each agent starts its own Copilot client on first use. Replacing or removing
an agent revokes its turns and retires its client without stopping other agents.
All agents still share the MCP server, serialized execution queue and IDL/ENVI
state. Separate chat histories do not isolate files, variables or datasets.

### Transport adapters

Resolve an [IAgentRunner](src/lib/chat/agent-runner.interface.ts) once, consume
`run(request, signal)` as an async event stream and use `cancel(sessionId)` on
that same runner. Chat adds first-message titles and formats events as SSE.

A future A2A adapter could map task and context IDs to conversations and
translate these events into task updates. It would need its own caller
authorization and unattended approval rules, not a second MCP server.
There is no A2A endpoint.

## Copilot turn routing

Copilot uses the [scoped MCP endpoint](../server/README.md#http-routing).
Each turn gets a fresh binding, even when resuming the same SDK session.
Only one turn can run per conversation. A second request receives an error
without replacing or cancelling the first turn.

Completion, cancellation, setup failure, client disconnect, agent settings
changes and shutdown revoke the binding. A tool waiting in the queue cannot
start after its turn ends.

To verify header replacement with the installed Copilot runtime, run this
from the repository root with Node 24.4 or later. The fixture uses a temporary
session directory and local MCP server, without sending a model prompt.

```sh
node --test libs/mcp/agents-server/test/copilot-mcp-headers.test.mjs
```

Visual of turn routing:

```
Conversation A
│
├── User: "Open this raster"
│   ├── Create binding #1
│   ├── Agent calls MCP tools
│   ├── Agent finishes responding
│   └── Revoke binding #1
│
├── User: "Calculate NDVI"
│   ├── Create binding #2
│   ├── Agent calls MCP tools
│   ├── Agent finishes responding
│   └── Revoke binding #2
```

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
