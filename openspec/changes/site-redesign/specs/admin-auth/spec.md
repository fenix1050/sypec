# Delta for Admin Auth

## Implementation Status

Implemented in `63e75ec` and `3b41c48`, covering role-based sessions, server authorization, Origin/Host guards, ADMIN user management, session invalidation, and secret-free audit records. Automated coverage is included in the completed 71-test suite. Deployment still requires applying the identity/session migration and performing target-environment verification.

## ADDED Requirements

### Requirement: Server-side authorization and safe denial

The system MUST authenticate and authorize every protected page, read, and state-changing server action before accessing protected data or performing a mutation. ADMIN SHALL have full administration; EDITOR SHALL be limited to products, categories, stock, prices, and product images. UI visibility MAY reflect permissions but MUST NOT be the sole enforcement. Denials MUST reveal neither account existence nor protected details.

#### Scenario: Editor invokes an ADMIN-only action

- GIVEN an authenticated EDITOR
- WHEN the editor directly invokes a users, roles, settings, or orders action
- THEN the server denies it before any protected read or mutation

#### Scenario: Unauthenticated request is denied safely

- GIVEN no valid session
- WHEN a protected route or action is requested
- THEN the response requires authentication without disclosing protected state

### Requirement: Sensitive-change audit records

The system MUST record the authenticated actor, target, action, and timestamp for user provisioning, disabling, role changes, and session revocation. Audit records MUST NOT contain passwords, session tokens, hashes, or environment secrets.

#### Scenario: Administrator changes a role

- GIVEN an authenticated ADMIN changes a user's role
- WHEN the change succeeds
- THEN an audit record identifies the actor, target, action, and time without secrets

## MODIFIED Requirements

### Requirement: User accounts with roles

The system MUST store administrator users in the database with a unique username, safe password hash, display name, an `ADMIN` or `EDITOR` role, an active flag, and a last-login timestamp. Only an authenticated ADMIN MAY provision, disable, or change roles; the system MUST NOT offer public signup. Disabling a user or changing their role MUST invalidate their active sessions. Bootstrap or migration from legacy environment-admin credentials MUST run only through controlled server deployment or seed tooling, MUST NOT log, persist, or expose the secret, and MUST preserve a usable ADMIN account without lockout.
(Previously: Database users had roles but lacked controlled provisioning, invalidation, and bootstrap rules.)

#### Scenario: Editor logs in with stored credentials

- GIVEN an active EDITOR user exists in the database
- WHEN correct credentials are submitted
- THEN a session is created AND the user is authenticated as EDITOR

#### Scenario: Controlled bootstrap preserves administration

- GIVEN legacy environment-admin credentials and no persistent ADMIN
- WHEN approved server bootstrap runs
- THEN one usable ADMIN is provisioned without exposing the credential

### Requirement: Argon2id password hashing

The system MUST hash passwords with scrypt or an equivalently approved memory-hard password-hashing primitive and MUST verify logins without plaintext storage or comparison. Login failure responses MUST NOT disclose whether the username exists.
(Previously: Passwords had to use argon2id via `@node-rs/argon2`.)

#### Scenario: Wrong password rejected

- GIVEN a stored user
- WHEN a wrong password is submitted
- THEN login fails AND no session is created

#### Scenario: Unknown username rejected safely

- GIVEN no matching user
- WHEN credentials are submitted
- THEN login fails with the same safe outcome as a wrong password

### Requirement: DB-backed sessions

The system MUST authenticate admins through database sessions holding only a hash of a random opaque token, `expiresAt`, `revokedAt`, and `lastUsedAt`; the raw token MUST be an HttpOnly, Secure in production, `SameSite=Lax` cookie. Every authenticated request MUST validate token, expiry, revocation, and the user's current active role. Logout MUST revoke its session and clear the cookie.
(Previously: Sessions stored an opaque token and checked only token, expiry, and revocation.)

#### Scenario: Expired session rejected

- GIVEN a session past its expiry
- WHEN a protected admin route is requested
- THEN access is denied AND the user must log in again

#### Scenario: Revoked session rejected

- GIVEN a session revoked by logout or admin action
- WHEN a protected admin route is requested
- THEN access is denied

#### Scenario: Disabled user loses access

- GIVEN an active user with issued sessions
- WHEN an ADMIN disables that user
- THEN all sessions are invalidated and future protected requests are denied

### Requirement: CSRF origin checks

The system MUST verify Origin and Host headers on every sensitive state-changing server action, including login, logout, user administration, product, category, stock, price, image, order, and settings mutations, and MUST reject a non-matching or missing required origin before mutation.
(Previously: Origin checks named only login, product creation, and order creation.)

#### Scenario: Cross-site action rejected

- GIVEN a request to a sensitive action with a foreign Origin header
- WHEN the action executes
- THEN the request is rejected without performing the mutation

#### Scenario: Invalid-origin logout is rejected

- GIVEN an authenticated session and a non-matching Origin
- WHEN logout is submitted
- THEN the session remains unchanged and no mutation occurs
