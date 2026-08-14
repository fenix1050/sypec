# Proposal: Site Redesign

## Intent

Create an original public commerce experience with clear catalog and quote paths, role-scoped administration, and secure Supabase-backed product images.

## Delivery Status

Implementation is complete in five committed work units: `63e75ec` (role-based sessions), `3b41c48` (ADMIN user management and audit), `f7d5094` (editable site settings), `27505c4` (Storage-backed product-image lifecycle), and `c349e8f` (public catalog and contact experience). These commits cover authentication, user/audit administration, settings, Storage/media lifecycle, safe public images, public shell/contact, and category discovery.

Automated verification completed with 71 tests passing, TypeScript validation, Prisma validation and generation, lint, production build, and Git diff checks. Deployment and manual validation remain outside this completed delivery: apply the three additive migrations, configure server-only Storage variables, run a live Storage-policy smoke test, and perform browser visual QA.

## Scope

### In Scope

- Redesign the homepage, public shell, contact page, and replaceable local temporary assets.
- Add ordered active-category discovery while preserving catalog, cart, and ordering routes.
- Expand ADMIN-editable business settings.
- Add distinct identities, ADMIN/EDITOR roles, revocable sessions, and server authorization.
- Let ADMIN and EDITOR upload, replace, and delete product images through server-only operations backed by a dedicated Supabase Storage `products` bucket.

### Out of Scope

- Public signup, SSO, social login, recovery, or broader authentication.
- Arbitrary file storage, browser-side privileged Storage access, or unverified secret exposure.
- Services, projects, brands, distributors, payments, final media, or copied content.

## Capabilities

### New Capabilities

- `public-commercial-experience`: Public shell, homepage, contact/quote paths, and temporary media.

### Modified Capabilities

- `catalog`: Order active categories and safely render verified Storage-backed product images.
- `site-settings`: Add public company/contact fields.
- `admin-auth`: Add identities, role assignment, and expiring/revocable sessions.
- `admin-panel`: Enforce server permissions and authorized product-image lifecycle operations.

## Approach

Keep Prisma and Supabase clients server-only; separate pure logic from React. Product-media operations authorize first, validate allowed type, size, and detected content, generate non-guessable object paths, and persist storage identity plus display metadata in `ProductImage`. Coordinate database and Storage writes with compensating cleanup; expose only verified catalog assets through constrained public read. Deliver independent slices under 400 authored changed lines: (1A) identity/session, (1B) settings/admin, (1C) product-image storage, (2) shell/contact, and (3) category catalog.

## Affected Areas

| Area                        | Impact       | Description                                        |
| --------------------------- | ------------ | -------------------------------------------------- |
| Auth/settings boundaries    | Modified     | Roles, sessions, authorization, business settings. |
| Product admin/media actions | Modified/New | Validated Storage lifecycle.                       |
| `ProductImage` persistence  | Modified     | Storage identity and display metadata.             |
| Public catalog/routes       | Modified/New | Responsive experience and safe image rendering.    |

## Risks

| Risk                                       | Likelihood | Mitigation                                                         |
| ------------------------------------------ | ---------- | ------------------------------------------------------------------ |
| Scope exceeds 400 lines                    | High       | Chain independently verifiable slices.                             |
| Malicious content or credential disclosure | High       | Validate content; isolate secrets server-side.                     |
| Storage/database drift                     | Medium     | Order writes, compensate failures, retain reconciliation metadata. |

## Rollback Plan

Revert slices independently. Disable image writes first, retain reconciliation metadata, restore catalog fallbacks, and remove objects only after database links are detached. Revoke sessions when reverting authorization.

## Dependencies

- Additive migration, approved temporary content, dedicated bucket/policies, and server-only credentials.

## Success Criteria

- [x] Visitors can browse or request a quote through the implemented public experience.
- [x] Public business content is ADMIN-editable and rendered responsively.
- [x] ADMIN/EDITOR access uses database-backed sessions and server authorization.
- [x] Both roles have implemented validated image lifecycle operations without browser-side privileged credentials.
- [x] Images use opaque paths, persist attachment metadata, and render through a safe public projection.
- [x] No arbitrary storage or broader authentication was added.
- [ ] The three migrations are applied in the target environment and server-only Storage variables are configured.
- [ ] Live Storage policy and browser visual QA pass in the deployed environment.
