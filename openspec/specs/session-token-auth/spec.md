## Purpose

Define the expected behavior for server-issued session authentication tokens across supported Node runtimes.

## Requirements

### Requirement: Server session tokens remain valid on modern Node runtimes
The server SHALL issue and verify authentication session tokens in a way that works on supported Node runtimes, including Node.js 25 and newer, without requiring the server package to migrate fully from CommonJS to ESM.

#### Scenario: Session token is created on login
- **WHEN** a single-user or multi-user login flow succeeds
- **THEN** the server issues a signed session token
- **THEN** the token can be consumed by existing authenticated request flows

#### Scenario: Session token is verified during an authenticated request
- **WHEN** a request includes a previously issued valid session token
- **THEN** the server verifies the token successfully on supported Node runtimes, including Node.js 25+

### Requirement: Authentication token payload semantics are preserved
The server SHALL preserve the current token payload semantics used by downstream authorization flows, including multi-user identity claims and single-user encrypted password claims.

#### Scenario: Multi-user session preserves identity claims
- **WHEN** the server issues a session token for a multi-user login or simple SSO exchange
- **THEN** the verified token payload exposes the user identity fields required by the current authorization flow

#### Scenario: Single-user session preserves encrypted password claim
- **WHEN** the server issues a session token for single-user password mode
- **THEN** the verified token payload includes the encrypted credential claim required by the current request-validation middleware

### Requirement: Invalid or expired tokens are rejected consistently
The server SHALL continue to reject invalid, malformed, or expired authentication tokens using the same authorization outcomes as the current implementation.

#### Scenario: Missing or invalid token is rejected
- **WHEN** an authenticated request is made without a token or with a token that fails verification
- **THEN** the request is rejected by the existing authentication middleware with an unauthorized response

#### Scenario: Expired token cannot refresh a session
- **WHEN** a client presents an expired session token to a request path that depends on session validation
- **THEN** the token is treated as invalid
- **THEN** the server does not attach an authenticated user to the request

### Requirement: Temporary SSO token exchange continues to issue sessions
The server SHALL continue to exchange valid temporary SSO tokens for normal session tokens without changing the current success and failure semantics.

#### Scenario: Temporary SSO exchange succeeds
- **WHEN** a valid temporary SSO token is presented to the session exchange endpoint before expiration
- **THEN** the server issues a valid session token for the associated user

#### Scenario: Temporary SSO exchange fails for invalid or expired input
- **WHEN** an invalid, expired, or already-consumed temporary SSO token is presented
- **THEN** the server rejects the exchange and does not issue a session token
