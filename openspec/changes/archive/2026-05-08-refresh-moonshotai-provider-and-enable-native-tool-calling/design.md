## Context

AnythingLLM already exposes a `moonshotai` provider in server settings, standard chat flows, and the AIbitat agent stack, but the integration is anchored to retired defaults. The provider hardcodes the legacy `.ai` endpoint, defaults to `moonshot-v1-32k`, and the agent provider still uses the prompt-based `UnTooled` fallback instead of Moonshot's native OpenAI-compatible tool calling.

This change crosses multiple modules:
- provider configuration and environment plumbing
- model discovery and context-window fallback behavior
- frontend Moonshot settings UI
- AIbitat native tool-calling flow and helper utilities

Moonshot's current Kimi models add one extra constraint: in thinking mode, multi-step tool use must replay the assistant's `reasoning_content` back into later requests. The current generic tool helper can inject an empty `reasoning_content` field for DeepSeek compatibility, but it does not preserve the actual content returned by a previous Moonshot step.

## Goals / Non-Goals

**Goals:**
- Make the Moonshot API base path configurable everywhere the provider is constructed.
- Default Moonshot configuration to `https://api.moonshot.cn/v1` and `kimi-k2.6`.
- Remove retired `moonshot-v1-*` models from the supported Moonshot selection path.
- Enable native tool calling for Moonshot agents using the existing OpenAI-compatible tool helper path.
- Preserve and replay provider-specific Moonshot reasoning metadata across chained tool calls so Kimi thinking-mode agents can complete multi-step tool workflows correctly.

**Non-Goals:**
- Persist Moonshot reasoning metadata into long-term workspace chat records for later cross-request replay.
- Introduce Moonshot built-in tools such as provider-native web search.
- Redesign the generic provider settings UX beyond the fields needed for Moonshot.

## Decisions

### 1. Use a configurable Moonshot base path with a product default

Moonshot deployment is region-sensitive: the China documentation defaults to `https://api.moonshot.cn/v1`, while international deployments may still require `https://api.moonshot.ai/v1`. We will add `MOONSHOT_AI_BASE_PATH` as the single source of truth and thread it through:
- standard Moonshot LLM provider construction
- Moonshot model discovery
- AIbitat Moonshot agent provider construction
- system settings serialization and frontend settings forms

The default value will be `https://api.moonshot.cn/v1`.

**Alternatives considered**
- Keep hardcoded `.ai` endpoint: rejected because it does not match current default docs and blocks regional deployments.
- Reuse the generic OpenAI base-path setting: rejected because Moonshot already has a first-class provider and should remain independently configurable.

### 2. Treat current Kimi models as the supported Moonshot model family

The product should stop presenting retired `moonshot-v1-*` models as normal choices. The Moonshot configuration flow will default to `kimi-k2.6`, filter retired `moonshot-v1-*` models from discovered selections, and update local context-window fallback entries for currently supported Kimi models.

This keeps Moonshot as a first-class provider while aligning defaults with live provider behavior.

**Alternatives considered**
- Keep old models selectable but hidden behind the default: rejected because the user explicitly wants them treated as retired, and stale selections would keep creating broken or confusing configurations.
- Hardcode a static allowlist without model discovery: rejected because it prevents the UI from adapting to future Kimi model additions.

### 3. Reuse the existing provider-specific metadata channel for reasoning replay

The existing AIbitat message contract already has a provider-specific escape hatch: `originalFunctionCall.extra_content`, which Gemini uses to replay `thought_signature`. We will extend the same pattern for Moonshot instead of inventing a second metadata channel.

Moonshot tool-call payloads will preserve:
- tool call id
- tool name
- parsed arguments
- `extra_content.moonshot.reasoning_content`

The generic OpenAI-compatible tool helper will be updated so it can:
- capture provider-specific reasoning metadata from Moonshot stream and non-stream completions
- attach that metadata to returned tool calls
- rebuild assistant/tool message pairs with the stored reasoning metadata on subsequent rounds

**Alternatives considered**
- Add a Moonshot-only message shape in AIbitat: rejected because it duplicates existing provider metadata handling and increases future provider divergence.
- Inject only an empty `reasoning_content` field like DeepSeek: rejected because Moonshot requires replaying the real reasoning content for multi-step thinking-mode tool chains.

### 4. Enable native tool calling for Moonshot agents and explicitly opt into thinking mode

The Moonshot agent provider will move from `UnTooled` to the shared `tooledStream` / `tooledComplete` path, matching the architecture already used by native tool-calling providers such as DeepSeek. The provider will explicitly opt into Moonshot thinking mode when invoking agent tool workflows and will stay within Moonshot's documented tool-choice constraints by using the default OpenAI-compatible tool flow.

**Alternatives considered**
- Keep `UnTooled`: rejected because it cannot use Moonshot's real tool-calling protocol and leaves Kimi agent capabilities underused.
- Implement a fully custom Moonshot tool helper: rejected initially because the shared OpenAI-compatible helper already solves most of the problem; only metadata preservation needs extension.

### 5. Keep reasoning replay scoped to in-memory tool chains for this change

Moonshot's critical reasoning replay requirement applies within the active multi-step tool conversation. AIbitat already carries recursive tool history in-memory while a request is executing, so we can satisfy the requirement without a database migration in this change.

Long-term persistence of reasoning metadata across separate requests remains out of scope. If later product work requires interrupted Moonshot tool chains to resume across requests, that can be addressed separately.

**Alternatives considered**
- Persist reasoning metadata in workspace chat records now: rejected because it expands scope into storage schema and history replay behavior that are not required to make single-request multi-step tool chains work.

## Risks / Trade-offs

- **[Risk] Moonshot stream payloads may expose reasoning metadata in a provider-specific shape that differs from existing OpenAI-compatible assumptions.** → Mitigation: isolate Moonshot parsing in the shared helper behind provider-aware extraction logic and cover both streaming and non-stream completions.
- **[Risk] Filtering retired models could hide a user’s currently saved retired model setting.** → Mitigation: keep backend loading tolerant of already-saved values while preventing new selection of retired models in the UI.
- **[Risk] In-memory-only reasoning replay will not help if a future workflow needs cross-request continuation.** → Mitigation: document this as an intentional non-goal and structure metadata plumbing so persistence can be added later without redesigning the agent contract.
- **[Risk] Endpoint configurability adds another provider-specific setting path.** → Mitigation: use a single `MOONSHOT_AI_BASE_PATH` setting consistently across settings, provider construction, and model discovery.

## Migration Plan

1. Add `MOONSHOT_AI_BASE_PATH` to environment/config plumbing with default fallback to `https://api.moonshot.cn/v1`.
2. Update Moonshot provider construction and model discovery to use the new base path.
3. Switch Moonshot defaults from `moonshot-v1-32k` to `kimi-k2.6` and filter retired `moonshot-v1-*` models from selection results.
4. Extend the shared AIbitat tool helper to preserve provider-specific metadata for Moonshot reasoning replay.
5. Move the Moonshot AIbitat provider to native tool calling and enable Moonshot thinking mode for tool workflows.
6. Verify standard chat, settings save/load, model discovery, and multi-step agent tool chaining against Moonshot configuration.

Rollback is straightforward:
- revert Moonshot agent provider to `UnTooled`
- revert `MOONSHOT_AI_BASE_PATH` usage back to the previous hardcoded endpoint
- restore prior default model behavior

No data migration rollback is required because this change does not alter persisted schemas.

## Open Questions

- None blocking for implementation. The main implementation uncertainty is the exact Moonshot reasoning payload shape returned by the SDK, which will be resolved during provider integration and covered in tests.
