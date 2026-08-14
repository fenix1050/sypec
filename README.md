# Sypec

Sypec is a catalog application for a construction-supplies distributor in Asunción, Paraguay. Customers browse products, create cart-based orders, and complete them through WhatsApp; administrators manage catalog data and orders.

## Current State

- Next.js 16, React 19, TypeScript, Tailwind CSS, and ESLint flat configuration.
- Prisma 7 with `@prisma/adapter-pg` uses PostgreSQL on Supabase as the active data layer.
- Zustand manages client cart state, Zod validates inputs, and Vitest covers pure domain logic.
- Prices are stored as integer Paraguayan guaranies and displayed as `Gs 5.000.000`.

See the [current status](docs/STATUS.md) for production-readiness requirements and the [development roadmap](docs/ROADMAP.md) for phased priorities, dependencies, milestones, verification expectations, and open decisions.

## Setup

```bash
npm ci
npm run prisma:generate
npx prisma migrate status
npm run prisma:seed
npm run dev
```

Create a local `.env` before running Prisma or the app. It must provide database, admin, and WhatsApp configuration values required by the current environment. Do not commit real secrets.

Production requires `DATABASE_URL`, `DIRECT_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, `NEXT_PUBLIC_WHATSAPP_PHONE`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY`. Keep the exact deployment checklist in sync with [docs/STATUS.md](docs/STATUS.md#checklist-de-preparación-para-producción).

`SUPABASE_SERVICE_ROLE_KEY` is server-only. Never prefix it with `NEXT_PUBLIC_`, expose it to browser code, or commit its value.

## Verification

```bash
npm run format:check
npm run lint
npm test
npx prisma validate
npm run build
```

## Administration

Set the required local environment variables in `.env`, then visit `/admin/login`.

The current administrator authentication is server-side and cookie-based. No administrator token is stored in `localStorage`.

## Development Standards

- [Testing](docs/standards/TESTING.md)
- [Security](docs/standards/SECURITY.md)
- [Documentation](docs/standards/DOCUMENTATION.md)
