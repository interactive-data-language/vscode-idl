# MCP: Server

Helper lib with startup info for the MCP server that is included with the extension for VSCode

## HTTP routing

Both routes accept stateless MCP POST requests from localhost:

- `/mcp` is for standalone clients. It uses the current host policy and does
  not require a chat session.
- `/mcp/scoped` is internal to the agents server. The server resolves the
  `X-Agent-Context` header to a turn's policy and conversation. Missing,
  unknown and revoked bindings return HTTP 403 without invoking a tool.

The standalone route rejects requests carrying the scoped header rather
than substituting host permissions. Keep binding values out of URLs, logs
and client configuration files. The host supplies them to the SDK in memory.

## Tool callbacks

Register a definition once with `server.registerTool(name, info, handler)`.
The SDK validates the input against a strict object schema, then the executor
calls `handler(context, params)`. Do not take agent identity or access settings
from the tool arguments.

- `context.executionId` correlates `server.sendIDLRequest` with backend progress.
- `context.notify({ message })` sends progress to this invocation only. Late
  messages are ignored after cancellation or completion.
- `context.signal` lets a handler stop cooperative work on cancellation.
- `context.policy` governs discovery and dispatch. Pass it to registry lists
  and check nested names before fetching a skill, inspecting an ENVI task or
  dispatching work. Permission to call a wrapper does not grant access to
  every item it can reference.
- `context.session` carries agent and conversation IDs when supplied by the
  host. Standalone MCP requests have no chat session.

The stateless endpoint registers only tools permitted by the host policy.
The executor checks access again when the call reaches the front of the queue.
Standalone discovery does not depend on which deferred toolsets a chat loaded.

## Shared backend

One queue serializes execution across callers. It does not isolate IDL variables,
open datasets, process settings or files. Cancelling a call stops progress and
prevents queued work from starting, but cannot undo effects already dispatched
to IDL or ENVI. The queue waits for an active handler to settle before starting
the next one.
