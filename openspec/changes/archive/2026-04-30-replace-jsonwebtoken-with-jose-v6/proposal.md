## Why

AnythingLLM server authentication currently depends on `jsonwebtoken`, whose transitive dependency chain crashes under Node.js 25 during startup. This blocks local development and future runtime adoption, so the JWT implementation needs to move to a library that works on modern Node versions without changing existing authentication behavior.

## What Changes

- Replace the server's `jsonwebtoken` dependency with `jose` v6 for session token signing and verification.
- Update the shared JWT helper layer to load `jose` from the current CommonJS server code without requiring a full ESM migration.
- Preserve current authentication semantics for single-user mode, multi-user sessions, and temporary SSO token exchange.
- Add or update tests that verify token issuance, token validation, expiry handling, and request middleware behavior across the migrated code paths.

## Capabilities

### New Capabilities
- `session-token-auth`: Server-issued authentication tokens remain valid and verifiable on supported Node runtimes, including Node.js 25+, while preserving existing login and request-validation behavior.

### Modified Capabilities
- None.

## Impact

- Affected code: `server/utils/http`, `server/utils/middleware/validatedRequest`, `server/endpoints/system`, `server/models/temporaryAuthToken`, and related tests.
- Dependency changes: remove `jsonwebtoken`, add `jose` v6.
- Runtime impact: fixes Node.js 25 startup failures without requiring the server package to switch from CommonJS to ESM.
