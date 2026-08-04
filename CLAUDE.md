# Sypec — Project Context

## Project

Sypec is a catalog web app for a construction-supplies distributor in Asunción, Paraguay (B2B + B2C). Customers browse products, add to cart, and place orders delivered via WhatsApp. An admin panel manages products and orders. Domain-specific: prices are integer guaraníes, formatted `Gs 5.000.000`.

## Stack

| Layer      | Tech                                                     |
| ---------- | -------------------------------------------------------- |
| Framework  | Next.js 15 (App Router)                                  |
| UI         | React 19, Tailwind 3.4                                   |
| Language   | TypeScript 5.6 strict                                    |
| ORM        | Prisma 5 (SQLite dev; PostgreSQL/Supabase in transition) |
| State      | Zustand 5 (client cart)                                  |
| Validation | Zod 3                                                    |
| Tests      | Vitest 2 (strict TDD via `npm test`)                     |

## Structure

```
src/
  app/                  # App Router pages & routes
    admin/              # Admin login + (protected) product management
    carrito/            # Cart page
    pedido/             # Order page
    productos/          # Catalog + product detail [slug]
  components/ui/        # Reusable UI components
  features/             # Feature folders per domain
    admin/              # Admin logic (products, orders)
    cart/               # Cart state & logic
    catalog/            # Catalog display logic
    orders/             # Order building, WhatsApp message
  hooks/                # Shared React hooks
  lib/                  # Infrastructure
    auth/               # Admin session auth (HMAC cookie)
    db/                 # Prisma client
    validations/        # Zod schemas
  types/                # Shared TS types
  utils/                # Pure helpers (formatters, calculations)
prisma/                 # Schema, migrations, seed
tests/                  # Vitest tests (pure logic)
public/                 # Static assets, logo
```

## Non-negotiable architecture rule

**Pure logic stays separate from React components.** Domain logic lives in `features/{domain}/` (calculations, formatters, message builders) as pure modules; React components consume it. Server actions go in `actions.ts`. `lib/` holds infrastructure (db, auth, validations).

## Conventions

- Path alias: `@/*` → `src/*` (both tsconfig and vitest).
- Prices: stored as **integer guaraníes**; formatted `Gs 5.000.000` (no decimals) via pure formatter.
- Tests: pure logic only, in `tests/` with `*.test.ts`, Vitest node env (`npm test`).
- Strict TDD: write the failing test first, then implement (`npm test` is the gate).
- Generated technical artifacts (specs, code comments, docs): English.
- Commits: conventional commits, no AI attribution.

## Active pending items affecting code

- **`next lint` is deprecated** in Next 15. Replacement (`eslint.config.mjs` flat config + `eslint .`) arrives with `sypec-foundations` — do not rework linting outside that change.
- **SQLite→PostgreSQL (Supabase) migration in progress** (`sypec-foundations`). Until merged: `DATABASE_URL` is SQLite; security/RLS sections marked _in transition_ in `docs/standards/SECURITY.md`.
- **Env vars** (`.env`, from `.env.example`): `DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, `NEXT_PUBLIC_WHATSAPP_PHONE`.
- Admin auth: stateless HMAC cookie, server-side; no admin token in `localStorage`.
- Domain note: real stock, wholesale/promo pricing, and WhatsApp as final channel are locked client decisions.

## New-session checklist

```bash
npm install
cp .env.example .env
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run prisma:seed
npm test
npm run dev
```

## Tools

- **CodeGraph**: query structural/codebase questions first (`codegraph_explore` or CLI) before manual searches.
- **Engram**: persistent memory — search before re-deriving decisions; save decisions/bugfixes proactively.
- **Gentle AI / SDD**: changes flow through `openspec/changes/` (SDD workflow). `sypec-foundations` and `sypec-dev-context` are active.

## Standards

- [Testing](docs/standards/TESTING.md)
- [Security](docs/standards/SECURITY.md)
- [Documentation](docs/standards/DOCUMENTATION.md)
