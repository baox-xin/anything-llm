## 1. Moonshot configuration plumbing

- [x] 1.1 Add `MOONSHOT_AI_BASE_PATH` to environment/config plumbing with a default fallback of `https://api.moonshot.cn/v1`
- [x] 1.2 Expose Moonshot base path through server settings serialization and update helpers
- [x] 1.3 Extend the Moonshot settings UI to edit base path alongside API key and model preference

## 2. Moonshot provider and model alignment

- [x] 2.1 Update Moonshot LLM provider construction to use the configurable base path and default model `kimi-k2.6`
- [x] 2.2 Update Moonshot model discovery to use the configurable base path and filter retired `moonshot-v1-*` models from selectable results
- [x] 2.3 Add local fallback context-window entries for supported Kimi models used by Moonshot, including `kimi-k2.6`

## 3. Native Moonshot agent tool calling

- [x] 3.1 Move the Moonshot AIbitat provider from `UnTooled` execution to the shared native OpenAI-compatible tool-calling path
- [x] 3.2 Enable Moonshot-compatible thinking-mode tool requests in the Moonshot agent provider without using incompatible tool-choice settings
- [x] 3.3 Extend the shared tool-calling helper to capture Moonshot reasoning metadata from streaming and non-streaming tool-call responses
- [x] 3.4 Replay preserved Moonshot reasoning metadata through `originalFunctionCall.extra_content` on subsequent tool-call rounds

## 4. Verification

- [x] 4.1 Add or update tests for Moonshot configuration defaults, base path handling, and retired-model filtering
- [x] 4.2 Add or update agent/tool-calling tests covering Moonshot native tool calls and reasoning replay across multi-step tool chains
- [x] 4.3 Verify the OpenSpec change is apply-ready and document any implementation caveats discovered during test coverage
