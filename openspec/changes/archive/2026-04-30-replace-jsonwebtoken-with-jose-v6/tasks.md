## 1. Dependency and helper migration

- [x] 1.1 Replace `jsonwebtoken` with `jose` v6 in `server/package.json` and refresh the server lockfile/dependency tree.
- [x] 1.2 Refactor `server/utils/http/index.js` to lazily import and cache `jose` from CommonJS.
- [x] 1.3 Convert `makeJWT` and `decodeJWT` to async helpers while preserving `JWT_SECRET`, `JWT_EXPIRY`, and existing payload semantics.

## 2. Authentication flow integration

- [x] 2.1 Update all direct `makeJWT` call sites in login and temporary SSO flows to await the migrated helper.
- [x] 2.2 Update all direct `decodeJWT` consumers in request-validation middleware and session lookup paths to await verification results.
- [x] 2.3 Confirm that invalid, missing, and expired token paths still return the existing authorization outcomes for single-user and multi-user modes.

## 3. Regression coverage and runtime validation

- [x] 3.1 Add or update server tests for JWT round-trip signing, expiry rejection, and invalid-token handling.
- [x] 3.2 Add or update tests covering middleware behavior and temporary SSO session exchange after the migration.
- [x] 3.3 Validate the server starts and auth token flows work under Node.js 25+ without requiring an ESM conversion.
