# Proposal: sypec-foundations

## Intent

Foundation modernization before launch: SQLite→PostgreSQL (Supabase), Prisma 5→7, clear 8 npm audit vulns, replace deprecated `next lint`, new data model (categories, stock/wholesale/promo, product images, delivery orders, roles, site settings), base security (argon2id, DB-backed sessions, login rate limit, CSRF, headers). Client decisions locked: construction-supplies catalog; WhatsApp final channel (no online payment); real stock; cap 2 ADMIN + 1-2 EDITOR; Vercel + Supabase free.

## Scope

### In Scope

- **Phase 0** (isolated, merged first): Supabase Postgres fresh start; Prisma 7 driver adapter; dep bumps (Next 15.x, vitest) clearing audit; `eslint.config.mjs` flat config replacing `next lint`; security headers; env rewrite (drop `NEXT_PUBLIC_WHATSAPP_PHONE`).
- **Phase 1**: schema v2 (User+roles, Session, SiteSetting, Category, Product + stock/brand/wholesale/promo, ProductImage, Order + status workflow, OrderItem + productName snapshot); DB sessions + argon2id login; admin CRUD (products/orders/settings/users); login rate limit + CSRF origin checks; seed rebuilt from real client data.
- Client-data questions below (gate seed only, not infra).

### Out of Scope

Online payment; self-service registration; category hierarchy; Next 16; Better-Auth/Upstash (Upstash only if abuse observed); price-tier table; private image bucket.

## Capabilities

No existing `openspec/specs/` — all capabilities below are NEW.

### New Capabilities

- `infrastructure`: Prisma 7 + Postgres/Supabase, adapter, migrations, deployment, headers.
- `admin-auth`: users, DB sessions, argon2id, roles + cap, rate limit, CSRF.
- `catalog`: categories, products (stock/brand/wholesale/promo, effective price), images, slug handling.
- `orders`: delivery address, status workflow, price/name snapshots, WhatsApp builder.
- `admin-panel`: product/order/settings/user management UIs + server actions.
- `site-settings`: single-row editable settings (WhatsApp phone, business info).

### Modified Capabilities

None.

## Approach

Fresh Postgres start (no ETL; dev has demo data only). Prisma 7 `prisma-client` generator → `generated/prisma` + `@prisma/adapter-pg` (migrations on 5432, app via Supavisor pooler 6543; validate `pgbouncer` flag early). Phase 1 order: schema v2 → auth/sessions → admin CRUD → hardening. Effective price = promo→wholesale(qty)→base; `canTransition(from,to)` — both pure, tested. Phone moves from env to SiteSetting, read server-side only.

## Affected Areas

| Area                                                           | Impact   | Description                                          |
| -------------------------------------------------------------- | -------- | ---------------------------------------------------- |
| `prisma/schema.prisma`, `prisma/seed.ts`, `prisma/migrations/` | Modified | Postgres schema v2 + migrations                      |
| `lib/db/prisma.ts`                                             | Modified | Prisma 7 generated-client + adapter                  |
| `lib/auth/admin.ts`                                            | Removed  | Replaced by DB sessions + argon2id                   |
| `features/orders/*`, `features/cart/*`, `features/admin/*`     | Modified | Pricing, address, status, CRUD, settings             |
| `app/admin/*`                                                  | Modified | Login, dashboard, product/order/settings/users pages |
| `package.json`, `next.config.mjs`, `.env.example`              | Modified | Deps, headers, remotePatterns, env                   |
| `eslint.config.mjs`                                            | New      | Flat config; `lint` script → `eslint .`              |

## Risks

| Risk                                      | Likelihood | Mitigation                                          |
| ----------------------------------------- | ---------- | --------------------------------------------------- |
| Prisma 5→7 breaking surface               | High       | Isolated Phase 0; green test/build/tsc gate         |
| Supabase free-tier hibernation (~7d idle) | Med        | Decide paid tier before launch; dev-first otherwise |
| Supabase pooler/adapter config            | Med        | Validate real query + migration early in Phase 0    |
| Role cap app-enforced (no DB CHECK)       | Low-Med    | Transactional service-layer guard + code doc        |
| argon2 native build                       | Low        | `@node-rs/argon2` prebuilt binaries                 |
| Phone move breaks `whatsapp-message.ts`   | Low        | Single file reads it; covered by tests              |

## Rollback Plan

- Phase 0 on its own branch/PR → revert the merge = single, safe rollback.
- Back up SQLite file, `package-lock.json`, and old env values before the swap; restore on revert.
- Migrations live in-repo (source of truth); Supabase project is recreate-able; demo-only data → no real-data loss risk.
- Env rollback: point `DATABASE_URL` back to SQLite + reinstall old lockfile.

## Dependencies

- Supabase project (free) + env credentials; Prisma 7 + `@prisma/adapter-pg`; `@node-rs/argon2`. Client data blocks ONLY the seed.

## Success Criteria

- [ ] `npm test`, `npm run build`, `npx tsc --noEmit` green after each phase
- [ ] `npm audit` clears all critical/high findings
- [ ] App serves real queries from Supabase Postgres (migration + adapter validated)
- [ ] Admin login uses DB sessions with expiry/revocation; roles enforced
- [ ] Product CRUD with stock/images; order status workflow; settings editable; WhatsApp uses SiteSetting phone
- [ ] Seed populated from client-provided real data

## Proposal question round

Data questions for the client — answer BEFORE seeding (do NOT block infra):

1. Real category list; flat or hierarchical?
2. Real WhatsApp number; same number for orders + public contact?
3. Business name, address, city, hours
4. Brands carried
5. Wholesale rule: fixed price @ min qty, or per-client negotiated? % or fixed Gs?
6. Stock visible publicly or admin-only?
7. Product photos: how many per product?
8. Delivery: free-text address or structured fields?
9. Licitaciones: dedicated reference field or just notes?
10. Real product list + prices (replaces A/C demo seed)
