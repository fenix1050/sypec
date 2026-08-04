# Exploration: sypec-foundations

Phase 0 + 1 of the master plan: infra (PostgreSQL/Supabase + Prisma 7), new data model, base security, and debt cleanup.

## Current State

**Stack**: Next.js 15.0.3 (App Router) + React 19 + TS 5.6 strict; Prisma 5 (SQLite); Zustand 5 (client cart); Zod 3; Tailwind 3.4. Tests: Vitest 2.1 (node env), 4 pure-logic tests green.

**Data model (prisma/schema.prisma)**: flat `Category`, `Product` (price Int Gs, single `imageUrl`, `active`), `Order` (customerName/Phone, `deliveryArea String?`, `status String` default `"PENDING"`), `OrderItem` (unitPrice/subtotal snapshot, but **no productName snapshot**). No User, no SiteSetting.

**Auth (lib/auth/admin.ts)**: stateless HMAC-signed cookie (`sypec_admin`, 8h). `verifyAdminCredentials` compares against **env vars** (`ADMIN_USERNAME`/`ADMIN_PASSWORD`) with **string `===` (not constant-time)**. `timingSafeEqual` is already used for the cookie signature.

**Orders (features/orders/actions.ts + whatsapp-message.ts)**: server action snapshots `unitPrice`/`subtotal` from live product price; builds a `wa.me` URL with `NEXT_PUBLIC_WHATSAPP_PHONE` (env, hardcoded at runtime default). WhatsApp is the final channel — no online payment (decided).

**Admin UI**: login page, dashboard (counts + recent 5 orders), product create form + read-only list. No orders management, no settings, no users. Admin session checked in `app/admin/(protected)/layout.tsx` only.

**Admin products (features/admin/actions.ts)**: `createProduct` calls `prisma.product.create` directly → **throws raw `P2002` on duplicate slug** (unhandled); no update/delete.

**Env surface**: `DATABASE_URL` (sqlite), `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, `NEXT_PUBLIC_WHATSAPP_PHONE` (the only NEXT_PUBLIC secret-ish value, public anyway).

**Debt confirmed**:

- `npm audit`: 8 vulns = 3 moderate, 4 high, 1 critical. Critical + 2 moderate are the **dev/test chain** (`vitest` critical direct; `@vitest/mocker`, `vite-node`, `esbuild` moderate). High: `next` (direct), `postcss`, `sharp` (transitive via Next image), `vite`. Fixing `vitest` and `next` clears almost everything.
- `next lint` script points at the deprecated command (removed in Next 15.3+); **no `eslint.config.mjs`** exists yet (ESLint 9 requires flat config).
- `createProduct` has no duplicate-slug handling.

## Affected Areas

- `prisma/schema.prisma`, `prisma/seed.ts`, `prisma/migrations/` — full data-model rework + Postgres.
- `lib/db/prisma.ts` — Prisma 7 generated-client import + `@prisma/adapter-pg` (Supabase pooler).
- `lib/auth/admin.ts` — replaced by DB-backed sessions + argon2id; `verifyAdminCredentials` deleted.
- `features/admin/actions.ts`, `features/admin/product-management.tsx`, `app/admin/(protected)/products/page.tsx` — product CRUD (stock, brand, promo, images), orders management, site settings, users.
- `features/orders/actions.ts`, `features/orders/whatsapp-message.ts`, `lib/validations/order.ts` — delivery address, status workflow, price-snapshot incl. effective (promo/wholesale) price, WhatsApp phone from SiteSetting.
- `features/cart/*`, `lib/validations/product.ts` — effective-price logic, new product fields.
- `.env.example`, `next.config.mjs` — DATABASE_URL to Supabase, security headers, `remotePatterns` for images.
- `package.json` — Prisma 7, Next 15.x bump, vitest bump, `lint` script rewrite.

## Approaches

### 1. Database migration: SQLite → PostgreSQL on Supabase

**Options**:

- **A. Fresh start on Postgres** (recommended): dev DB has demo seed only, zero real data → reset migrations, `migrate dev` against Supabase, re-seed. No data-transfer tooling needed.
  - Pros: clean, no ETL risk, one migration, Prisma 7 wants Postgres-first anyway.
  - Cons: none for this repo (no real data); seed must be rebuilt with real categories (blocked on client data).
- **B. Dump/import SQLite → Postgres** (e.g. `pgloader` or custom script): pointless here — only demo rows exist. Rejected.

**Implementation notes (Prisma 7 + Supabase)**:

- Generator becomes `provider = "prisma-client"` with `output = "../generated/prisma"` + `importFileExtension = ""` (Next bundler compat); import `PrismaClient` from that generated path, not `@prisma/client`.
- Datasource `provider = "postgresql"`; Prisma 7 requires a **driver adapter**: `@prisma/adapter-pg` (`PrismaPg`). In production (Vercel serverless) connect through the **Supavisor transaction pooler** (port 6543); migrations run against the direct connection (port 5432). Exact `PrismaPg` pooler flag (`pgbouncer`) must be validated during apply.
- Free-tier gotchas: project **pauses after ~7 days of inactivity** (hibernation) — acceptable for dev, a real operational risk for a live catalog with no traffic; 500MB storage (fine); pooler + connection-string quirks.
- `postinstall` (`prisma generate`) keeps working; add `prisma migrate deploy` step for CI/Vercel.

### 2. Auth: users table + real sessions (security requirement)

- **A. Custom DB-backed sessions** (recommended): new `User` (id, username unique, `passwordHash`, name, `role` enum `ADMIN|EDITOR`, `active`, lastLoginAt) and `Session` (id, userId, opaque token, expiresAt, revokedAt, createdAt, lastUsedAt). Cookie stores the opaque token; per-request lookup + expiry/revocation check; logout/revoke deletes or marks the row.
  - Pros: full expiration + revocation for free, no framework, ~50 lines, auditable, aligns with "2 admins + 1-2 editors" and future per-user audit.
  - Cons: one DB query per authed request (fine at this scale).
- **B. Stateless signed cookie (current) + revocation list**: keep HMAC cookie, add revoked-token table. More moving parts, no real benefit over A.
- **C. Auth library (Better-Auth)**: fast to wire, but heavy for 2-4 users, adds abstractions and version churn. Rejected for now; revisit if the client later wants registration/self-service.

**Passwords**: `argon2id` via `@node-rs/argon2` (prebuilt binaries — no node-gyp pain on Windows or Vercel). Alternative `bcryptjs` (pure JS, slower) or `argon2` (native build risk). **Never** env-var credentials.
**Roles cap (max 2 ADMIN / 2 EDITOR)**: Postgres cannot express "at most 2" with a CHECK/unique index; enforce with a transactional service-layer guard (count role before grant) + document. Tradeoff accepted at this scale.

### 3. Session/request security

- **Rate limiting on login**:
  - A. **Upstash Ratelimit** (`@upstash/ratelimit` + Redis): standard serverless answer; note **Vercel KV is being retired** (marketplace migration) — use Upstash directly, not Vercel KV. Costs a dependency + account.
  - B. **Postgres-based fixed/sliding window** (own `LoginAttempt` table or count on failed logins per IP+username): zero extra infra, works fine for a low-traffic admin login, harder to tune. Recommended as the cheaper start; Upstash only if abuse is observed.
- **CSRF**: Next.js Server Actions already validate Origin/Host; add an explicit origin check in sensitive actions (`loginAdmin`, `createProduct`, `createOrder`) as defense-in-depth. Cookies already `sameSite=lax`, `httpOnly`.
- **timingSafeEqual**: already used for cookie signature; with DB sessions the comparison is on a stored token hash — keep constant-time habits.
- **Security headers** via `next.config.mjs` `headers()`: CSP (careful with inline scripts + `nonce`), `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security` (on prod).
- **Zero client secrets**: `NEXT_PUBLIC_WHATSAPP_PHONE` removed — phone lives in `SiteSetting`, read server-side only. Honest note (decided): network anti-DDoS stays with the platform (Vercel).
- **SiteSetting**: single-row table (`id` fixed): `businessName`, `whatsappPhone`, `address`, `city`, `businessHours`. Editable from admin.

### 4. Data model v2

- **Category**: keep flat (`name`, `slug`) — add `parentId` later only if the real business needs hierarchy. Real categories are a **client input**.
- **Product**: + `stock Int @default(0)` (+ optional `lowStockThreshold Int?`), `brand String?`, `wholesalePrice Int?` + `wholesaleMinQty Int?` (mayorista), `promoPrice Int?` (+ optional `promoEndsAt DateTime?`), keep `price Int` (Gs). Effective price = promo → wholesale (qty≥min) → base; pure function in `order-calculations`/`cart-calculations` (testable).
  - Alternative pricing model: `PriceTier` table (productId, minQty, price). More flexible, overkill for 1–2 tiers now. Rejected.
- **Images**: multiple per product → `ProductImage` model (id, productId, url, alt?, position). Storage = Supabase Storage public bucket `products`; admin uploads via server action (service-role server-side or signed upload URL). Add `images.remotePatterns` in `next.config.mjs` for `next/image`. Signed URLs + private bucket are possible but complicate `next/image` caching — public bucket is the pragmatic call at this scale.
- **Order**: `status` → enum `PENDING → CONFIRMED → SHIPPED → COMPLETED | CANCELLED`; transitions validated by a pure `canTransition(from,to)` (testable). Replace `deliveryArea` with required `deliveryAddress` free text + optional `deliveryReference` (client passes exact address by WhatsApp; structured fields are a client question). Add optional `externalRef String?` for licitaciones reference.
- **OrderItem**: + `productName` snapshot (today the WhatsApp message reads the name from the **live** product — breaks if the product is renamed/deleted; snapshot it at order time). `unitPrice`/`subtotal` already snapshot the **effective** price.

### 5. Debt cleanup

- Bump **Next 15.0.3 → latest 15.x** (kills the `next` high + transitive `sharp`/`postcss`); keep major at 15 this change (a separate Next 16 migration is out of scope).
- Bump **vitest** to current (kills the critical + `vite`/`esbuild`/`@vitest/mocker`/`vite-node` chain).
- Add **`eslint.config.mjs`** flat config (`eslint-config-next/flat`), replace `"lint": "next lint"` with `eslint .` (ESLint 9 requires flat config).
- `createProduct`/`updateProduct`: catch unique-constraint violation (`P2002`) → friendly message + slug suggestion; also add update/delete + stock editing.
- Decision note: no lint/format config for pure-logic modules currently; keep tests in `tests/*.test.ts` (Vitest node env) per openspec config.

## Recommendation

1. **Phase 0 (infra, isolated, merge first)**: Prisma 5→7 + Postgres (Supabase) with fresh migration + driver adapter rewrite of `lib/db/prisma.ts`; dependency bumps (Next 15.x, vitest) that clear the audit; eslint flat config; security headers. Gate: `npm test` + `npm run build` + `tsc --noEmit` green.
2. **Phase 1 (model + features)**, in this order: (a) schema v2 migration (User, SiteSetting, ProductImage, Category, Product, Order, OrderItem) + validations + snapshot logic with tests; (b) auth: argon2id + DB sessions + roles + login UI + user seed; (c) admin: product CRUD (stock/brand/promo/images), orders list + status workflow, site settings editor, users editor; (d) security hardening: login rate limit (start Postgres-based, Upstash if needed), CSRF origin checks, secret hygiene (remove `NEXT_PUBLIC_WHATSAPP_PHONE`).
3. Seed rebuild happens only after the client provides real data (see below) — infra and schema are NOT blocked on it, only the seed.

## Risks

- **HIGH**: Prisma 5→7 breaking change surface (new `prisma-client` generator + generated path, driver adapter requirement, ESM output) — mitigated with an isolated Phase 0 and a green build/test gate.
- **MEDIUM**: Supabase free-tier hibernation after ~7 days idle — real for a low-traffic live catalog; decide paid tier or keep dev-only until launch.
- **MEDIUM**: Supabase pooler + Prisma adapter config (port 6543 vs 5432, `pgbouncer` flag) — validate early in Phase 0 with a real query + migration run.
- **LOW-MED**: role-cap and pricing rules are app-enforced (no DB constraint for "max 2 admins") — document in code.
- **LOW**: argon2 native dep — use `@node-rs/argon2` (prebuilt) to avoid node-gyp on Windows/Vercel.
- **LOW**: moving WhatsApp phone from env to SiteSetting touches `whatsapp-message.ts` signature and the public flow — small, but note it breaks if anyone reads the env var directly (only that one file does).
- **LOW**: admin routes currently only gate on cookie — DB session lookup adds a dependency on the DB for `/admin`; acceptable.

## Data Needed From Client (blocking only the real seed)

1. Real **category list** (names; flat or hierarchical?).
2. Real **WhatsApp business number** (and whether the same number serves orders + public contact).
3. **Business data**: legal name, address, city, hours (for SiteSetting + footer).
4. **Brands** they carry (for `Product.brand` + category seed).
5. **Wholesale rule**: fixed price at a min quantity, or per-client negotiated? Discount % vs fixed Gs? (drives `wholesalePrice`/`promoPrice` modeling).
6. **Stock visibility**: show available stock publicly or admin-only?
7. **Photos**: do they have product photos? how many per product?
8. **Delivery**: free-text address OK, or do they want structured fields (street/city/reference)?
9. **Licitaciones**: needs a dedicated order field/reference, or just notes?
10. Real **product list with prices** to replace the demo seed (A/C + refrigeration demo data is wrong for the business).

## Ready for Proposal

Yes — infrastructure decisions are settled; the proposal should also carry the client-data questions above (they gate the seed, not the infra).
