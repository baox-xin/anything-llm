## Purpose

Define the expected configuration and model-selection behavior for the Moonshot provider.

## Requirements

### Requirement: Moonshot provider uses a configurable API base path
The system SHALL allow the Moonshot provider to use a configurable API base path across provider construction, model discovery, and saved settings, with a default of `https://api.moonshot.cn/v1`.

#### Scenario: Moonshot uses the default base path when none is configured
- **WHEN** Moonshot provider settings are loaded without an explicit Moonshot base path
- **THEN** the system uses `https://api.moonshot.cn/v1` as the effective Moonshot API base path
- **THEN** standard chat, agent, and model-discovery flows use that effective base path consistently

#### Scenario: Moonshot accepts an explicit international base path
- **WHEN** an operator configures a Moonshot base path such as `https://api.moonshot.ai/v1`
- **THEN** the system saves and reuses that value for Moonshot provider construction
- **THEN** Moonshot model discovery and agent invocations use the configured base path instead of the default

### Requirement: Moonshot defaults and model selection align to current Kimi models
The system SHALL default Moonshot to current Kimi models and SHALL prevent new Moonshot configuration flows from selecting retired `moonshot-v1-*` models.

#### Scenario: New Moonshot configuration defaults to kimi-k2.6
- **WHEN** Moonshot settings are first loaded without a saved Moonshot model preference
- **THEN** the default Moonshot model preference is `kimi-k2.6`

#### Scenario: Retired Moonshot v1 models are not offered for new selection
- **WHEN** the system retrieves the available Moonshot model list for the settings UI
- **THEN** model entries whose identifiers begin with `moonshot-v1-` are excluded from the selectable results
- **THEN** current Kimi models remain selectable

### Requirement: Moonshot fallback context windows remain accurate for supported Kimi models
The system SHALL provide a local fallback context-window mapping for supported Moonshot Kimi models so prompt sizing remains correct even when remote context-window metadata is unavailable.

#### Scenario: Context window fallback is used when remote model metadata is unavailable
- **WHEN** the system cannot resolve Moonshot context-window metadata from the shared remote model map
- **THEN** the system falls back to a local Moonshot model mapping for supported Kimi models
- **THEN** `kimi-k2.6` is treated as a 256k-context model for prompt budgeting
