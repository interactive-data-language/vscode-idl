# Proposal

## Why

The agents server creates one chat runtime and copies capability filters into shared registries. Two agents cannot safely use different settings at the same time. Users should be able to choose a specialist without running another server or changing an existing conversation.

## What Changes

- Support named agents and a designated default. Migrate single-agent settings and keep existing chat clients working without an agent selector.
- Let users configure providers, reasoning, instructions, skills, MCP tools and ENVI tools per agent. Expose discovery and selection through server APIs.
- Derive policy from settings rather than updating five mutable filter copies. Apply it to both discovery and execution, including named lookups inside tools.
- Carry agent and conversation identity across the Copilot-to-MCP HTTP boundary. Share tool definitions but isolate conversation state, progress and cancellation.
- Give chat a transport-independent run contract that a future A2A adapter can reuse.

This change does not implement A2A endpoints, agent delegation, a new client UI, private content directories or isolated IDL processes.

## Capabilities

### New Capabilities

- `agent-sessions`: Configure, select and run agents with separate conversation lifecycles and a compatible default.
- `mcp-execution-policy`: Resolve invocation context and enforce settings consistently over shared capabilities.

### Modified Capabilities

None.

## Impact

The versioned agents configuration, chat and configuration APIs, Copilot session management, MCP callbacks and registries change together. Standalone MCP and language-server registrations must continue to work without a chat runtime. IDL/ENVI state remains shared; this is not a tenant isolation boundary.
