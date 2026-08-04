# Sypec — Agent Context

## Project

Sypec is a catalog web app for a construction-supplies distributor in Asunción, Paraguay (B2B + B2C). Customers browse products, add to cart, and place orders via WhatsApp. Admin panel manages products and orders.

## Stack (summary)

Next.js 15 (App Router) + React 19 + TypeScript 5.6 strict; npm. Prisma 5 (SQLite dev; Supabase in transition); Zustand 5; Zod 3; Tailwind 3.4; Vitest 2 (strict TDD via `npm test`). Prices: integer guaraníes, formatted `Gs 5.000.000`.

## Structure (summary)

- `src/app/` — pages & routes (admin, carrito, pedido, productos/[slug])
- `src/features/{admin,cart,catalog,orders}/` — domain logic (pure modules: calculations, formatters, message builders)
- `src/components/ui/` — reusable UI components
- `src/lib/{auth,db,validations}/` — infrastructure (HMAC cookie auth, Prisma client, Zod)
- `src/hooks/`, `src/types/`, `src/utils/` — shared React hooks, types, pure helpers
- `prisma/`, `tests/`, `public/` — schema/seed, Vitest tests (pure logic), assets

## Non-negotiable architecture rule

**Pure logic stays separate from React components.** Domain logic lives in `features/{domain}/` as pure modules; React components consume it. Server actions go in `actions.ts`. `lib/` holds infrastructure.

## Recommended workflow before touching code

1. Understand the architecture first — consult [CLAUDE.md](CLAUDE.md) for full context.
2. Use CodeGraph for structural/codebase questions before manual searches.
3. Search Engram before re-deriving decisions; save decisions/bugfixes proactively.
4. Avoid duplication: check existing pure logic, features, and utils before adding new code.
5. Plan before large changes; if the change is risky or large, propose it before implementing.
6. Strict TDD: write the failing test first, then implement; `npm test` must pass.
7. Do not report "done" without evidence (tests green, build passes, feature verified).

## Standards

- [Testing](docs/standards/TESTING.md)
- [Security](docs/standards/SECURITY.md)
- [Documentation](docs/standards/DOCUMENTATION.md)
