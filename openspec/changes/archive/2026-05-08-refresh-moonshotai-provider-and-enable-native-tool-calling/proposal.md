## Why

The existing `moonshotai` integration is present in the product, but it is aligned to retired Moonshot defaults and does not expose the current Kimi endpoint and agent contract needed for `kimi-k2.6`. As a result, Moonshot users can select stale models, cannot configure regional endpoints cleanly, and the agent stack cannot fully use Moonshot's native multi-step tool calling with preserved reasoning state.

## What Changes

- Add configurable Moonshot API base path support across server, agent, and settings flows, with a default of `https://api.moonshot.cn/v1` and support for international deployments.
- Update Moonshot defaults from retired `moonshot-v1-*` models to `kimi-k2.6`.
- Remove retired `moonshot-v1-*` models from the supported Moonshot selection path and align fallback context-window handling to current Kimi models.
- Enable native OpenAI-compatible tool calling for Moonshot agents instead of the current prompt-based `UnTooled` fallback.
- Preserve and replay Moonshot `reasoning_content` across multi-step tool invocations so Kimi thinking-mode agents remain protocol-correct through chained tool use.

## Capabilities

### New Capabilities
- `moonshot-provider-configuration`: Configure Moonshot with a user-visible base path, current default models, filtered supported model selection, and correct fallback context-window behavior.
- `moonshot-agent-tool-calling`: Execute Moonshot agent requests with native tool calling, Kimi thinking mode, and multi-step reasoning state replay using preserved `reasoning_content`.

### Modified Capabilities
- None.

## Impact

- Affected code includes Moonshot LLM providers, custom model discovery, model context-window fallback logic, agent provider/tool helper logic, environment/settings plumbing, and Moonshot settings UI.
- The change introduces a new environment/configuration surface for Moonshot base path selection.
- Agent message contracts will expand to carry provider-specific tool-call metadata needed to replay Moonshot reasoning state across chained tool calls.
