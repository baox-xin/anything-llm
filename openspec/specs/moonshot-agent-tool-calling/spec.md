## Purpose

Define the expected agent tool-calling behavior for Moonshot Kimi models.

## Requirements

### Requirement: Moonshot agents use native tool calling
The system SHALL execute Moonshot agent tool workflows using Moonshot's native OpenAI-compatible tool-calling protocol instead of the prompt-based fallback tool-selection flow.

#### Scenario: Moonshot agent returns a native tool call
- **WHEN** a Moonshot-powered agent receives a prompt that requires one of the available tools
- **THEN** the provider sends the tool definitions through the native Moonshot chat-completions tool interface
- **THEN** the agent parses the returned native tool call without relying on prompt-generated JSON function selection

#### Scenario: Moonshot agent completes without tools
- **WHEN** a Moonshot-powered agent receives a prompt that does not require any available tool
- **THEN** the provider can return a normal assistant response through the same native Moonshot completion flow

### Requirement: Moonshot thinking-mode tool chains preserve reasoning state
The system SHALL preserve Moonshot `reasoning_content` across multi-step tool-calling rounds so Kimi thinking-mode workflows remain valid through chained tool execution.

#### Scenario: Streaming tool call preserves reasoning metadata for the next round
- **WHEN** a Moonshot streaming response emits a tool call while thinking mode is enabled
- **THEN** the system stores the tool call's associated Moonshot reasoning metadata with the in-memory tool-call history
- **THEN** the next Moonshot request replays that reasoning metadata with the corresponding assistant tool-call message

#### Scenario: Non-streaming tool call preserves reasoning metadata for the next round
- **WHEN** a Moonshot non-streaming response emits a tool call while thinking mode is enabled
- **THEN** the system stores the tool call's associated Moonshot reasoning metadata with the in-memory tool-call history
- **THEN** the next Moonshot request replays that reasoning metadata with the corresponding assistant tool-call message

### Requirement: Moonshot thinking-mode tool requests remain protocol compatible
The system SHALL construct Moonshot agent tool requests in a way that remains compatible with Moonshot's documented thinking-mode tool constraints.

#### Scenario: Thinking-mode Moonshot tool request avoids incompatible tool choice settings
- **WHEN** the system invokes a Moonshot agent request with tools and thinking mode enabled
- **THEN** the request uses only Moonshot-compatible tool-choice behavior for that mode
- **THEN** the request does not rely on an incompatible explicit tool-choice mode that would cause Moonshot to reject the call
