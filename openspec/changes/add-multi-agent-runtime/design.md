# Design

## Context

See [the proposal](proposal.md). Startup constructs one `Chat`. `Chat` copies both MCP lists at construction, while `UpdateServerConfig` updates separate registry filters and forwards only the MCP whitelist to `MCPServer`. The HTTP server builds a fresh SDK server per POST and registers all tools. `CopilotChatFramework` connects over localhost HTTP and uses the client session ID for both caching and persistent SDK resume. An in-memory chat context alone cannot reach those callbacks.

## Proposed architecture

```mermaid
flowchart TB
    Chat[Chat API] --> Manager[Agent manager]
    A2A[Future A2A adapter] -.-> Manager

    subgraph Agents[Per-agent runtimes]
        Default[Default agent: Copilot client and sessions]
        Named[Named agent: Copilot client and sessions]
    end
    Manager --> Default
    Manager --> Named

    Default -->|Turn binding| Scoped
    Named -->|Turn binding| Scoped
    External[Standalone MCP clients] --> Standalone

    subgraph Shared[Shared MCP server]
        Scoped[Scoped endpoint: resolve agent and conversation]
        Standalone[Standalone endpoint: use host policy]
        Scoped --> Policy[Apply policy to discovery and calls]
        Standalone --> Policy
        Policy --> Registry[Shared tool registry]
        Registry --> Executor[Tool executor: per-call context]
        Executor --> Queue[Shared execution queue]
    end

    Queue --> IDL[Local IDL / ENVI]
    Queue --> Bridge[WebSocket bridge]
```

Each agent has its own settings and conversations. The dashed path shows where a future A2A adapter would reuse the same runtime without a second MCP server.

## Goals / Non-Goals

**Goals:** Register capabilities once, resolve authority for each call, and keep conversation state local to its owner. Preserve the existing SDK event stream and deferred toolset behavior.

**Non-goals:** No separate server per agent, process sandboxing, agent-to-agent handoffs, new protocol dependency or per-agent filesystem overlays. Shared catalog entries retain their existing names and precedence.

## Decisions

### 1. Separate lifetimes rather than switch a global current agent

| Lifetime          | Owner and state                                                                    |
| ----------------- | ---------------------------------------------------------------------------------- |
| Server            | Express, MCP facade, catalogs, IDL index, WebSocket bridge, shared execution queue |
| Agent revision    | Immutable settings, derived policy, lazy Chat and Copilot client                   |
| Conversation      | Agent ID + client session ID, persistent SDK identity, loaded toolsets             |
| Turn / invocation | Request headers, current todos, binding, execution ID, abort signal, progress sink |

`AgentManager` resolves the default or an explicit ID before routing models, instructions, messages and cancellation. Use the existing `Chat` as the first runtime rather than adding a second wrapper. One lazy client per active agent avoids mixing provider credentials; pooling is deferred. Disconnect idle sessions and dispose clients and timers on replacement, removal or shutdown.

Use the same composite key for cache, cancellation and persisted resume. Map new keys to collision-free SDK IDs in a reserved namespace. Preserve legacy IDs only for the migrated original agent, never whichever agent happens to be default later. Reject client IDs that could address that internal namespace. A different agent starts a distinct conversation, not a handoff.

### 2. Make settings authoritative

Define narrow policy/context contracts below the agents server so language-server tools need no dependency on chat or provider credentials. Derive normalized read-only sets once per settings revision, not mutable filters on `Chat`, `MCPServer` or instruction, skill and task registries. Pass policy into list, get and execute paths. Keep unfiltered inventory for administrative routes only. Preserve host-supplied mandatory instructions separately from user-selectable content.

Deferred toolsets control schema visibility, not authorization. Intersect core, newly loaded and restored toolsets with current permissions. Check nested names inside skill and ENVI handlers before retrieval or backend dispatch. Do not temporarily swap filters around asynchronous work.

### 3. Bind Copilot HTTP calls explicitly

```text
Chat route -> AgentManager -> run(agent, session, message, signal)
  -> Copilot session -> localhost scoped MCP endpoint + opaque binding
  -> resolve binding -> filtered registry -> executor -> shared backend
Standalone client -> existing /mcp -> standalone policy -> same registry and executor
```

Use a separate local scoped route requiring a server-issued opaque header, not an agent ID supplied by the model. This distinguishes a missing binding from intentional standalone access. Verify the installed SDK forwards headers on discovery, call and resume before integration. Do not put binding values into URLs, traces or the current raw request-header log. Fail closed on absent, unknown, expired or revoked scoped bindings.

Issue the binding when building the SDK session configuration for a turn. Bind it to agent revision and conversation; revoke on completion, error, cancellation, eviction, replacement or shutdown. Prevent overlapping turns from replacing one another's binding in the same conversation. Test resume with a fresh binding rather than assuming the SDK refreshes cached connections.

Keep `MCPServer` as a facade. Separate definition storage from invocation handling and adapt SDK `ServerContext` into a callback context with execution ID, policy, optional session identity, signal and notification function. Retain ID-based progress routing for existing backend callbacks; release it in `finally`. Filter per-request registrations and recheck binding and policy when queued work actually starts.

### 4. Publish revisions atomically

Introduce `agents` keyed by stable ID and `defaultAgent` in the next versioned schema. Server, packages and IDL remain host settings. Expose safe summaries via `GET /api/agents`; use optional `agentId` in chat message bodies and query parameters for related lookup and cancellation routes. Use existing configuration routes for management and scoped enabled flags. Preserve legacy singular settings reads and writes as a default-agent projection without dropping siblings.

Validate before saving or publishing. On agent change, revoke affected bindings, cancel affected turns, discard cached toolsets and rebuild lazily; unrelated agents continue. Already dispatched backend effects cannot be undone. Keep existing restart rules for host settings.

### 5. Adapt protocols at the edge

Expose a run/cancel contract using resolved identity, message, model options, cancellation and an async event stream. Keep HTTP/SSE formatting and chat-only title generation outside the shared run contract. A future A2A adapter maps task/context IDs to separate sessions and maps events to task updates. It must define caller authorization and unattended permissions before exposure; do not inherit interactive approval defaults. No separate MCP registration or A2A runtime is needed.

## Risks / Trade-offs

- Shared IDL state -> retain serialization; document that variables, datasets and filesystem effects remain shared. Policy limits named capabilities, not arbitrary code execution.
- Stale SDK connections or toolset replay -> exercise real HTTP discovery, resume and revocation with disjoint policies; reject stale calls before dispatch.
- More client processes -> start lazily and verify shutdown releases resources.
- Agent selection is not authentication -> retain localhost MCP restrictions and do not expose new remote transports.

## Migration Plan

1. Introduce policy and invocation contracts behind existing single-agent entry points. Validate standalone and language-server callers first.
2. Enable scoped HTTP and the manager with a single default. Verify resume and cancellation before exposing selection.
3. Extend the existing migration chain from 2.0.0, preserving all old agent settings under `default`. Back up the original configuration before the first migrated write. Publish multi-agent APIs and document client selection.
4. To roll back, stop the new runtime and restore the prior binary and configuration backup together. Retain new configuration and namespaced session data separately; older versions cannot interpret additional agents.
