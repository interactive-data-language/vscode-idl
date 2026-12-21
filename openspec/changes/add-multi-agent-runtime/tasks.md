# Tasks

## 1. Derive access from settings

- [x] 1.1 Define a shared read-only policy derived from settings. Test whitespace, case, empty lists and blacklist precedence across all four capability types.
- [x] 1.2 Replace stored filters in Chat, MCPServer and the three registries with explicit policy inputs. Test simultaneous opposing policies against the same catalog and preserve mandatory host instructions.
- [x] 1.3 Remove filter synchronization from UpdateServerConfig and use the policy for configuration inventory. Test enabled flags after live edits and verify repository updates still work.
- [x] 1.4 Document selection versus administrative inventory in the agents-server README with an example of overlapping lists.

## 2. Scope MCP invocations

- [x] 2.1 Separate registered definitions and execution behind the MCPServer facade. Verify duplicate rejection, strict schemas and serialized execution with focused tests.
- [x] 2.2 Adapt callbacks to a typed invocation context and update standalone and language-server registrations. Type-check consumers and test progress routing and cleanup on success, error and cancellation.
- [x] 2.3 Filter discovery and enforce direct and nested access at dispatch. Test denied skill retrieval, instruction selection, ENVI parameter requests and task calls with no backend side effects.
- [x] 2.4 Document the callback contract and shared IDL state limitations; verify standalone discovery remains independent of chat toolsets.

## 3. Connect Copilot to scoped MCP

- [x] 3.1 Verify SDK header forwarding with a local HTTP fixture covering discovery, execution and resumed sessions with a replacement binding.
- [x] 3.2 Add a localhost-only scoped endpoint and binding lookup. Test missing, unknown and revoked bindings, unchanged standalone access and absence of binding values in logs.
- [x] 3.3 Issue turn bindings in Copilot session configuration and revoke on all exit paths. Test overlapping turns, failed setup, disconnect and revocation while queued.
- [x] 3.4 Document standalone versus scoped routing and confirm examples do not expose binding values.

## 4. Isolate agent runtimes

- [x] 4.1 Introduce AgentManager with a default runtime and lazy per-agent Chat/framework instances. Verify two providers use separate credentials and shutdown releases both clients and timers.
- [x] 4.2 Scope session cache, SDK persistence and cancellation by agent and conversation. Test matching external IDs, reserved identifiers, restart, eviction and legacy resume after a default change.
- [x] 4.3 Apply current policy to core, loaded and restored toolsets. Extend toolset tests to prove removed permissions cannot return through replay.
- [x] 4.4 Extract run/cancel and event contracts from chat transport concerns. Test a non-HTTP consumer and verify existing SSE events, titles and to-dos still work.
- [x] 4.5 Document session ownership and the future A2A adapter boundary without advertising an A2A endpoint.

## 5. Publish configuration and selection APIs

- [ ] 5.1 Add the versioned schema, backup and migration to a named default. Extend load-config tests for legacy and 2.0.0 inputs, preserved settings, repeat loads and invalid defaults.
- [ ] 5.2 Wire validated revisions into startup and configuration updates. Test replacement, deletion, legacy edits preserving siblings, unchanged host restart rules and failure without partial publication.
- [ ] 5.3 Add safe agent summaries and optional selection to chat, models, instructions, cancellation and inventory. Test omitted and unknown IDs and exact summary fields.
- [ ] 5.4 Update shared request types, API documentation and configuration examples. Run API route documentation checks and validate single- and multi-agent examples against the schema.
- [ ] 5.5 Exercise two agents end to end with opposite policies and identical session IDs. Verify independent results, progress, cancellation and restart alongside an unchanged standalone MCP client.
