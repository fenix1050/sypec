# Admin Auth Specification

## Purpose

Administrator authentication: real user accounts with roles, argon2id password hashing, DB-backed sessions with expiry and revocation, login rate limiting, and CSRF defense.

## Requirements

### Requirement: User accounts with roles

The system MUST store administrator users in the database with a unique username, an argon2id password hash, display name, an `ADMIN` or `EDITOR` role, an active flag, and a last-login timestamp. The system MUST NOT authenticate from environment-variable credentials.

#### Scenario: Editor logs in with stored credentials

- GIVEN an active EDITOR user exists in the database
- WHEN correct credentials are submitted
- THEN a session is created AND the user is authenticated as EDITOR

### Requirement: Argon2id password hashing

The system MUST hash passwords with argon2id via `@node-rs/argon2` and MUST verify logins against the stored hash in constant time. The system MUST NOT store or compare plaintext passwords.

#### Scenario: Wrong password rejected

- GIVEN a stored user
- WHEN a wrong password is submitted
- THEN login fails AND no session is created

### Requirement: DB-backed sessions

The system MUST authenticate admins through DB sessions holding an opaque token, `expiresAt`, `revokedAt`, and `lastUsedAt`, stored in an httpOnly, `sameSite=lax` cookie. Every authenticated admin request MUST validate the session token, expiry, and revocation state.

#### Scenario: Expired session rejected

- GIVEN a session past its expiry
- WHEN a protected admin route is requested
- THEN access is denied AND the user must log in again

#### Scenario: Revoked session rejected

- GIVEN a session revoked by logout or admin action
- WHEN a protected admin route is requested
- THEN access is denied

### Requirement: Role capacity limit

The system MUST NOT allow more than 2 active ADMIN users and MUST NOT allow more than 2 active EDITOR users. The guard MUST run in a transactional service layer (no DB constraint) and MUST block the change when the cap would be exceeded.

#### Scenario: Third admin blocked

- GIVEN 2 active ADMIN users
- WHEN an attempt is made to grant ADMIN to another active user
- THEN the change is rejected with a friendly error

### Requirement: Login rate limiting

The system MUST rate-limit login attempts per IP and username using a Postgres-backed window and MUST reject attempts beyond the threshold for a cooldown period.

#### Scenario: Repeated failures trigger cooldown

- GIVEN a threshold of failed attempts for one IP+username pair
- WHEN another attempt is made within the cooldown
- THEN login is rejected with a retry-after message

### Requirement: CSRF origin checks

The system MUST verify Origin/Host headers on sensitive server actions (`loginAdmin`, `createProduct`, `createOrder`) and MUST reject requests whose origin does not match the application host.

#### Scenario: Cross-site action rejected

- GIVEN a request to a sensitive action with a foreign Origin header
- WHEN the action executes
- THEN the request is rejected without performing the mutation
