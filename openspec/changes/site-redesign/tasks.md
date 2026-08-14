# Tasks: Site Redesign

## Review Workload Forecast

| Field               | Value                                                       |
| ------------------- | ----------------------------------------------------------- |
| Historical estimate | ~2,860 changed lines; planning-only, not actual commit size |
| Delivered split     | `63e75ec` → `3b41c48` → `f7d5094` → `27505c4` → `c349e8f`   |
| Delivery strategy   | Completed direct delivery                                   |
| Chain strategy      | Five dependency-ordered commits                             |

Decision needed before apply: No — implementation is already committed.
Chained PRs recommended: Not applicable to this completed direct delivery.
Chain strategy: Completed in five dependency-ordered commits.
400-line budget risk: Historical planning risk; no longer an apply gate.

### Delivered Work-Unit Mapping

| Unit | Goal                       | Commit    | Focused test command                                                    | Runtime scenario               | Rollback boundary                 |
| ---- | -------------------------- | --------- | ----------------------------------------------------------------------- | ------------------------------ | --------------------------------- |
| A    | Identity/session/bootstrap | `63e75ec` | `npx vitest run tests/admin-auth.test.ts`                               | Login→revoke                   | `schema.prisma`, seed, `admin.ts` |
| B    | Policy/Origin guards       | `63e75ec` | `npx vitest run tests/authorization.test.ts tests/origin-check.test.ts` | N/A: pure guards               | `features/admin/auth/`            |
| C    | Boundaries/audit           | `3b41c48` | `npx vitest run tests/admin-user-management.test.ts`                    | EDITOR→users/orders            | admin actions/pages               |
| D    | ADMIN settings             | `f7d5094` | `npx vitest run tests/site-settings.test.ts`                            | ADMIN save; EDITOR deny        | settings feature/page             |
| E    | Storage/validation         | `27505c4` | `npx vitest run tests/product-image-validation.test.ts`                 | Live policy smoke test pending | media migration/adapter           |
| F    | Media lifecycle/UI         | `27505c4` | `npx vitest run tests/product-image-lifecycle.test.ts`                  | Replace/delete failure         | image action/UI                   |
| G    | Public images              | `c349e8f` | `npx vitest run tests/public-product-image.test.ts`                     | Verified/legacy/fallback       | catalog image views               |
| H    | Shell/contact              | `c349e8f` | `npx vitest run tests/public-commercial-experience.test.ts`             | Browser visual QA pending      | public pages/assets               |
| I    | Category discovery         | `c349e8f` | `npx vitest run tests/category-discovery.test.ts`                       | Browser visual QA pending      | discovery/home                    |

## Phase 1: Identity and Server Boundary

- [x] 1.1 **RED:** Add `tests/admin-auth.test.ts`: scrypt parity, generic login denial, session expiry/revocation/current-role, cookie flags, and disabled-ADMIN bootstrap.
- [x] 1.2 **GREEN:** Add `User`, user-linked `AdminSession`, and `AdminAuditEvent` to `prisma/schema.prisma`, migration, and `prisma/seed.ts`; bootstrap only when no ADMIN exists.
- [x] 1.3 **GREEN:** Replace `src/lib/auth/admin.ts` and login/logout in `src/features/admin/actions.ts` with scrypt, hashed opaque sessions, `/admin` cookies, and safe audit.
- [x] 1.4 **RED:** Add authorization, Origin/Host, and audit cases in `tests/{authorization,origin-check,admin-user-management}.test.ts`: role matrix, deny-before-port, invalidation, and secret-free audit records.
- [x] 1.5 **GREEN:** Create `src/features/admin/auth/{authorization,origin}.ts` with fresh-user `requirePermission` and mutation-first `assertSameOrigin`.
- [x] 1.6 **GREEN:** Origin-check, guard, and audit `src/features/admin/actions.ts`, `src/features/orders/actions.ts`, and `src/app/admin/(protected)/{layout,page,products/page}.tsx`; add ADMIN user/session controls in `src/features/admin/users/actions.ts` and `src/app/admin/(protected)/users/page.tsx`.

## Phase 2: ADMIN Settings

- [x] 2.1 **RED:** Add `tests/site-settings.test.ts`: single-row compatibility, phone/link validation, public omission, and non-ADMIN unchanged state.
- [x] 2.2 **GREEN:** Add settings fields/migration and `src/features/site-settings/{validation,public}.ts` for ADMIN input and sanitized public data.
- [x] 2.3 **GREEN:** Create `src/features/admin/settings/{actions,management}.tsx` and `src/app/admin/(protected)/settings/page.tsx`; authorize reads, Origin-check writes, and hide EDITOR controls.

## Phase 3: Server-only Product Media

- [x] 3.1 **RED:** Add `tests/product-image-validation.test.ts`: allowed magic bytes, MIME mismatch, 5 MiB limit, and opaque path validation. Live browser-policy verification remains task 5.2.
- [x] 3.2 **GREEN:** Add media fields/migration, public-read-only `products` policy, and server-only `src/lib/storage/products.ts` after authorization.
- [x] 3.3 **RED:** Add `tests/product-image-lifecycle.test.ts`: unauthorized no-Storage access, attach-after-upload, and replacement/deletion compensation.
- [x] 3.4 **GREEN:** Create `src/features/admin/product-images.ts`; Origin-check/authorize ADMIN/EDITOR controls in `src/features/admin/{actions.ts,product-management.tsx}` and `src/app/admin/(protected)/products/page.tsx`.
- [x] 3.5 **RED:** Add `tests/public-product-image.test.ts`: ordered verified URLs, readable legacy URLs, and non-actionable detached/unverified/unavailable fallback.
- [x] 3.6 **GREEN:** Create `src/features/catalog/product-images.ts`; update product card and `src/app/productos/{page,[slug]/page}.tsx` with safe projections.

## Phase 4: Public Experience and Discovery

- [x] 4.1 **RED:** Add `tests/public-commercial-experience.test.ts`: paired catalog/quote paths, malformed-link omission, and temporary-asset fallback.
- [x] 4.2 **GREEN:** Update `src/app/{layout,page}.tsx`; create `src/app/contacto/page.tsx`, public shell components, and replaceable `public/site-redesign/` assets.
- [x] 4.3 **RED:** Add `tests/category-discovery.test.ts`: active ascending order, inactive hiding, and empty-state `/productos` access.
- [x] 4.4 **GREEN:** Create `src/features/catalog/category-discovery.ts`; update `src/app/{page,productos/page}.tsx` with active ordered discovery.

## Phase 5: Release Verification

- [x] 5.1 Complete automated verification: `npm test` (71 passing tests), `npx tsc --noEmit`, `npx prisma validate`, `npx prisma generate`, `npm run lint`, `npm run build`, and Git diff checks.
- [ ] 5.2 Apply the three migrations, configure server-only Storage variables, run a live Storage-policy smoke test, and complete browser visual QA.

Threat-matrix rows are N/A; no threat-matrix RED task applies.
