# Sypec

Sypec is a catalog application for a construction-supplies distributor in Asunción, Paraguay. Customers browse products, create cart-based orders, and complete them through WhatsApp; administrators manage catalog data and orders.

## Current State

- Next.js 16, React 19, TypeScript, Tailwind CSS, and ESLint flat configuration.
- Prisma 5 with SQLite is the current development data layer; PostgreSQL on Supabase is the next platform milestone.
- Zustand manages client cart state, Zod validates inputs, and Vitest covers pure domain logic.
- Prices are stored as integer Paraguayan guaranies and displayed as `Gs 5.000.000`.

See the [development roadmap](docs/ROADMAP.md) for phased priorities, dependencies, milestones, verification expectations, and open decisions.

## Setup

```bash
npm install
cp .env.example .env
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run prisma:seed
npm run dev
```

## Verification

```bash
npm run test
npm run build
```

## Administration

Set the required local environment variables in `.env`, then visit `/admin/login`.

The current administrator authentication is server-side and cookie-based. No administrator token is stored in `localStorage`.

## Development Standards

- [Testing](docs/standards/TESTING.md)
- [Security](docs/standards/SECURITY.md)
- [Documentation](docs/standards/DOCUMENTATION.md)
