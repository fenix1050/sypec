# Design: Site Redesign

## Technical Approach

Deliver chained, server-first slices. Replace the environment-credential HMAC cookie with persistent users, deny-by-default authorization, and revocable database sessions. Protected pages/actions authorize before Prisma or Storage; sensitive mutations validate Origin/Host first. Preserve server-only Supabase images and sanitized public view models. Exclude public signup, SSO, recovery, MFA, and wider identity features.

## Delivery Status

The designed code slices are implemented in committed work units: authentication (`63e75ec`), ADMIN users and audit (`3b41c48`), settings (`f7d5094`), Storage/media lifecycle (`27505c4`), and public images, shell/contact, and category discovery (`c349e8f`). Automated verification completed: 71 tests passed, and TypeScript, Prisma validate/generate, lint, build, and Git diff checks passed.

The deployment boundary is still pending. The target environment must apply the identity/session, site-settings, and product-image Storage migrations; configure server-only Storage variables; prove Storage policies with a live smoke test; and receive browser visual QA. No live deployment, browser verification, or Storage-policy verification is recorded here.

## Architecture Decisions

| Option                                                          | Tradeoff                                                                                   | Decision and rationale                                                                                                                                                                                                                                                                                          |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Persistent identity/session vs signed cookie                    | More schema work; enables role changes, expiry, revocation, and disabled-user enforcement. | Add `User(username, passwordHash, displayName, role, active, lastLoginAt)`, `AdminSession(userId, tokenHash, expiresAt, revokedAt, lastUsedAt)` with an explicit `userId` foreign key and required relation to `User`, and `AdminAuditEvent`. Hash random tokens with SHA-256; keep raw tokens only in cookies. |
| Node `scrypt` vs native dependency                              | Requires parameter encoding and dummy verification; avoids plaintext and native packaging. | Encode version, parameters, salt, and key; use constant-time comparison and equal scrypt work for unknown usernames.                                                                                                                                                                                            |
| Central policy plus boundary checks vs layout-only checks       | Each entry point must call policy code; direct actions cannot bypass a layout.             | Before every protected read or mutation, `requirePermission` resolves the session through `AdminSession.userId`, loads the holder's current `User.active` and `User.role`, then authorizes. ADMIN has full administration; EDITOR has only products, categories, stock, prices, and product images.             |
| Server Storage adapter with recoverable state vs browser upload | More server orchestration; privileged credentials never reach browsers.                    | Keep the approved public-read-only `products` bucket, magic-byte/size checks, opaque paths, verified attachments, and compensating cleanup.                                                                                                                                                                     |

## Data Flow

```text
login -> Origin/Host -> user lookup + scrypt -> token hash/session -> HttpOnly cookie
protected read -> session + current User -> requirePermission -> Prisma -> sanitized view model
sensitive action -> Origin/Host -> session + current User -> requirePermission -> validation -> DB/Storage -> audit
```

The cookie is `HttpOnly`, `SameSite=Lax`, `Secure` in production, path `/admin`, and expires with the session. Logout validates origin, revokes, audits without secrets, and clears it. Disabling a user or changing a role atomically revokes all sessions. Pages redirect safely; actions use one generic denial.

Catalog discovery queries only active categories ordered by visitor sort ascending; when none exist, its empty state keeps the product-list route/action reachable. The public image mapper derives Storage URLs only for verified attachments, but continues reading legacy URL-based `ProductImage` records during additive migration without inventing verification or Storage identity. Unavailable legacy URLs and unavailable, detached, or unverified attachments emit no actionable image target and render the fallback. Images authorize before Storage, validate JPEG/PNG/WebP at ≤5 MiB against detected bytes, use opaque paths, and attach only after upload.

## File Changes

| File                                                                                                                                                                                 | Action        | Description                                                                                                          |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------- | -------------------------------------------------------------------------------------------------------------------- |
| `prisma/schema.prisma`, `prisma/migrations/<timestamp>_site_redesign/migration.sql`, `prisma/seed.ts`                                                                                | Modify/Create | Add users, roles, sessions, audit, settings/media fields, bucket policy, and bootstrap.                              |
| `src/lib/auth/admin.ts`, `src/features/admin/auth/{password,origin,authorization}.ts`                                                                                                | Modify/Create | Replace legacy cookie auth; implement scrypt, same-origin checks, session validation, permissions, and safe denials. |
| `src/features/admin/actions.ts`, `src/features/admin/users/actions.ts`, protected pages                                                                                              | Modify/Create | Authorize before protected access; add ADMIN-only user/session controls and audit.                                   |
| `src/features/orders/actions.ts`, settings/image/product/category actions                                                                                                            | Modify        | Check Origin/Host before all mutations, including login/logout and orders.                                           |
| `src/lib/storage/products.ts`, `src/features/admin/product-images.ts`, catalog/admin components                                                                                      | Create/Modify | Preserve server-only Storage lifecycle and verified public projection.                                               |
| Public shell/contact/settings/category files                                                                                                                                         | Modify/Create | Implement the other approved specifications safely.                                                                  |
| `tests/{admin-auth,authorization,origin-check,admin-user-management,product-image-validation,product-image-lifecycle,public-product-image,site-settings,category-discovery}.test.ts` | Create        | RED-first pure and port-backed coverage.                                                                             |

## Interfaces / Contracts

`AdminSession` requires `userId: string` plus `user: User`; the database foreign key prevents orphan sessions. `Role = 'ADMIN' | 'EDITOR'`; `Permission = 'admin:all' | 'product:write' | 'category:write' | 'stock:write' | 'price:write' | 'image:write'`. `requirePermission` returns the freshly loaded actor or denies before each protected read/mutation. `assertSameOrigin` rejects missing, malformed, foreign, or Host-mismatched origins before mutation. Audits contain only actor, target, action, and timestamp.

## Testing Strategy

| Layer       | What to Test                                                                                                                                             | Approach                                                           |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Unit        | Role matrix, scrypt parity, session-holder refresh, bootstrap predicate, Origin/Host matrix, category ordering/empty state, legacy/verified image mapper | Vitest pure modules, RED first.                                    |
| Integration | Authorization order, disabled/role-changed holder denial, atomic invalidation/audit, cookies, media compensation                                         | Mock ports; denied calls touch neither protected data nor Storage. |
| Boundary    | Protected-route denial; all sensitive actions reject missing/foreign origin; anonymous image read and browser mutation/list denial                       | Route/action harness plus Supabase policy smoke test.              |

## Threat Matrix

Protected routing is covered above; the reference matrix contains only unrelated process/VCS boundaries.

| Boundary                 | Applicability                           | Design response | Planned RED tests |
| ------------------------ | --------------------------------------- | --------------- | ----------------- |
| Documentation-like paths | N/A — no executable-file classification | None            | None              |
| Git repository selection | N/A — no Git execution                  | None            | None              |
| Commit state             | N/A — no commit automation              | None            | None              |
| Push state               | N/A — no push automation                | None            | None              |
| PR commands              | N/A — no PR integration                 | None            | None              |

## Migration / Rollout

Preserve the independently verifiable, sub-400-authored-line units: (A) identity/session, (B) permission enforcement, (C) settings, (D) Storage schema/client/validation, (E) media lifecycle/admin UI, (F) public media rendering, (G) shell/contact, and (H) category discovery. Unit A runs controlled deployment/seed bootstrap only when no persistent `User` with role `ADMIN` exists, regardless of active state. A disabled ADMIN therefore blocks silent reprovisioning. Recovery is a separate, explicit server-operator procedure that selects an existing ADMIN, reactivates it, rotates its password from protected secret input, revokes sessions, and records a secret-free audit event; it is never an automatic bootstrap or public route. Remove legacy credentials only after login validation. Apply additive data first, preserve legacy image fields as nullable/readable without backfilled verification, and retain media reconciliation fields until cleanup.

### Pending rollout steps

1. Apply `20260814105000_site_redesign_identity`, `20260814120000_site_settings`, and `20260814123000_product_image_storage` in the target environment.
2. Configure the required server-only Storage variables without exposing privileged credentials to browser code.
3. Smoke-test anonymous direct read and browser denial of Storage list/write/update/delete operations.
4. Perform desktop and mobile browser visual QA for the public shell, contact page, catalog, image fallback, and category discovery states.

## Open Questions

None.
