# Spec Delta

## Purpose

Let clients choose a configured agent while keeping conversations separate and existing single-agent clients working.

## ADDED Requirements

### Requirement: Compatible default agent
The server SHALL support named agents with one designated default and preserve existing single-agent settings and conversations.

#### Scenario: Upgrade without client changes
- **WHEN** a supported single-agent configuration is upgraded and a client resumes a conversation without selecting an agent
- **THEN** the default agent retains the former provider, reasoning, instructions, filters and conversation history

#### Scenario: Invalid replacement
- **WHEN** a settings update removes the designated default without selecting a valid replacement
- **THEN** the server rejects the update and retains the prior configuration

### Requirement: Agent discovery and selection
Clients SHALL be able to discover agents and select one consistently for model discovery, instruction selection and chat.

#### Scenario: Discover agents
- **WHEN** a client lists agents
- **THEN** it receives IDs, names, descriptions and the default ID without credentials or provider headers

#### Scenario: Select a specialist
- **WHEN** a client selects a specialist with a different provider and instruction set
- **THEN** model and instruction options, defaults and subsequent completion use that specialist's settings

#### Scenario: Unknown selection
- **WHEN** a client explicitly selects an unknown agent
- **THEN** the request fails without starting a default-agent run

### Requirement: Conversation isolation
The server SHALL scope history, loaded toolsets, to-dos, events and cancellation to the agent and conversation together.

#### Scenario: Concurrent conversations
- **WHEN** two agents run with the same client session ID and one is cancelled
- **THEN** only the selected run stops and the other continues with its own events and to-dos

#### Scenario: Resume after restart
- **WHEN** one agent loaded a deferred toolset and both agents resume after restart
- **THEN** only the originating conversation restores that load, subject to current policy, and neither receives the other's history

### Requirement: Agent settings lifecycle
The server SHALL apply accepted agent settings to subsequent runs without resetting unrelated agents.

#### Scenario: Edit a specialist
- **WHEN** an administrator changes one specialist's instructions and tool access
- **THEN** its next turn uses the new settings and an unrelated active conversation continues uninterrupted
