# Spec Delta

## Purpose

Apply each agent's settings consistently when discovering and invoking capabilities on shared infrastructure.

## ADDED Requirements

### Requirement: Settings determine access
The system SHALL evaluate MCP tools, ENVI tools, skills and selectable instructions against the calling agent's corresponding settings. Names are trimmed and case-insensitive. A nonempty whitelist limits access to its members; blacklist exclusions always win.

#### Scenario: Conflicting lists
- **WHEN** an item appears on both lists with different capitalization and surrounding spaces
- **THEN** the item is disabled in the administrative view and excluded from agent discovery

#### Scenario: Empty whitelist
- **WHEN** an agent has an empty whitelist and one blacklisted item
- **THEN** all otherwise eligible items except that item pass this filter

### Requirement: Enforce policy beyond discovery
Agent calls MUST NOT retrieve or invoke excluded capabilities by naming them directly or using a permitted wrapper tool.

#### Scenario: Concurrent agents with opposite permissions
- **WHEN** two agents request the same MCP tool and only one permits it
- **THEN** only that agent discovers it and only its call reaches the handler

#### Scenario: Nested lookups
- **WHEN** an agent requests a blocked skill, selects a blocked instruction, or requests parameters or execution for a blocked ENVI tool
- **THEN** the request fails without returning the excluded content or dispatching the blocked task

### Requirement: Invocation ownership
Each MCP invocation SHALL use its originating context for access checks, progress and cancellation. Invalid or revoked bindings MUST NOT fall back to standalone access.

#### Scenario: Interleaved notifications
- **WHEN** two calls are outstanding and one reports progress or is cancelled
- **THEN** only the originating call receives the progress or cancellation

#### Scenario: Revoked access
- **WHEN** a queued call has not started and its agent loses permission before dispatch
- **THEN** the call fails before invoking the handler and later requests using the old binding are rejected

#### Scenario: Standalone client
- **WHEN** an existing standalone client connects without a chat binding
- **THEN** it uses the host's standalone settings without inheriting any conversation's deferred toolsets or requiring a chat session
