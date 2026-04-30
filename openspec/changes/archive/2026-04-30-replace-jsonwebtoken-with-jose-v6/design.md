## Context

The server package currently uses `jsonwebtoken` through a shared helper module in `server/utils/http`. That helper is consumed by login endpoints, request-validation middleware, and temporary SSO token exchange. Under Node.js 25, the `jsonwebtoken` dependency chain fails during module load, which prevents the server from starting at all.

The current server package is CommonJS and declares support for Node 18+. The project also ships Docker assets and other runtime environments that still target Node 18, so this change must not require a full runtime baseline increase or a broad ESM migration.

Authentication behavior is security-sensitive. The migration must preserve the current semantics for:

- single-user password-based sessions
- multi-user session tokens
- temporary SSO token exchange into a session token
- expired or invalid token handling in middleware and session refresh flows

## Goals / Non-Goals

**Goals:**

- Replace `jsonwebtoken` with `jose` v6 in the server authentication token path.
- Restore compatibility with Node.js 25+ while preserving compatibility with existing CommonJS server code.
- Preserve current token payload semantics, expiry handling, and downstream authorization behavior.
- Add regression coverage around JWT helper behavior and the request paths that depend on it.

**Non-Goals:**

- Converting the server package from CommonJS to ESM.
- Changing token format, claims model, or authentication policy.
- Expanding authentication features beyond the current migration scope.
- Raising the project-wide Node runtime baseline as part of this change.

## Decisions

### Use `jose` v6 with dynamic import from CommonJS

The server will adopt `jose` v6 as the JWT implementation, but it will be loaded through `await import("jose")` inside the shared HTTP helper instead of switching the package to ESM.

Rationale:

- `jose` v6 is the target library for future-facing Node runtimes.
- Dynamic import allows CommonJS code to consume the ESM-first package without forcing the rest of `server/` to migrate.
- This keeps the change scoped to the authentication helper and its direct callers.

Alternatives considered:

- Keep `jsonwebtoken` and pin Node to an older version.
  Rejected because it preserves a known compatibility failure and fights the desired runtime direction.
- Adopt `jose` v5.
  Rejected because the chosen direction is `jose` v6 and future Node versions.
- Convert the entire server package to ESM.
  Rejected because it expands the blast radius well beyond the authentication migration.

### Make JWT helper functions asynchronous at the boundary

`makeJWT` and `decodeJWT` will become asynchronous because `jose` signing and verification are asynchronous. Existing call sites that already run in async contexts will be updated to `await` these helpers.

Rationale:

- It matches the `jose` API directly.
- The affected call sites are limited and already inside async Express handlers or async helpers.
- Keeping async at the shared helper boundary avoids hiding Promise behavior behind sync wrappers.

Alternatives considered:

- Introduce sync wrappers or alternate token libraries.
  Rejected because it would add indirection or undermine the migration target.

### Preserve existing payload contract and verification semantics

The migration will keep using the existing `JWT_SECRET` and `JWT_EXPIRY` environment configuration. Token payloads used today, including `id`, `username`, and encrypted `p`, will remain unchanged. Verification failures will continue to resolve to the existing "invalid/expired token" behavior used by middleware and session helpers.

Rationale:

- Downstream authorization logic already expects these fields and fallback semantics.
- Preserving the contract minimizes migration risk and avoids forced re-auth policy changes beyond invalid tokens that can no longer verify.

Alternatives considered:

- Redesign token claims or rotate to a new claim layout.
  Rejected because it changes authentication behavior rather than replacing the implementation.

### Add focused regression tests around auth token paths

The change will add or update tests around the helper and the middleware behavior instead of relying only on manual login verification.

Rationale:

- The existing repo does not appear to have direct tests for these helpers.
- JWT migrations are easy to regress through missed `await`s or changed failure semantics.

Alternatives considered:

- Manual verification only.
  Rejected because the change is security-sensitive and spans several code paths.

## Risks / Trade-offs

- [Async migration misses a call site] -> Update all direct `makeJWT` and `decodeJWT` consumers and verify with targeted tests plus a search-based audit.
- [Behavior drift between `jsonwebtoken` and `jose`] -> Preserve the existing payload shape, secret source, and expiry inputs; verify invalid, expired, and valid-token scenarios.
- [Dynamic import overhead on hot paths] -> Cache the imported `jose` module inside the helper so import resolution occurs once per process.
- [Legacy tokens become unverifiable after rollout] -> Keep the signing algorithm and secret strategy aligned where possible, and document that invalid legacy sessions may require re-login if compatibility cannot be preserved byte-for-byte.

## Migration Plan

1. Replace the `jsonwebtoken` dependency with `jose` v6 in `server/package.json`.
2. Update `server/utils/http` to lazily import and cache `jose`, then migrate signing and verification helpers.
3. Update all direct call sites to await the migrated helpers.
4. Add regression tests for helper round-trip behavior and middleware validation behavior.
5. Validate the server under both the current supported runtime and Node.js 25+.

Rollback strategy:

- Revert the dependency and helper changes as a single change set if the migration introduces unacceptable auth regressions.
- If rollout occurs in an environment with active sessions, be prepared for users to re-authenticate after rollback or re-deploy because token verification behavior may differ across implementations.

## Open Questions

- Whether `jose` verification with the preserved algorithm and secret encoding fully accepts tokens previously minted by `jsonwebtoken` in this codebase, or whether a one-time re-login expectation should be documented.
