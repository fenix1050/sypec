# Infrastructure Specification

## Purpose

Foundation modernization for the Sypec catalog: PostgreSQL on Supabase via Prisma 7, an audit-clean toolchain, flat ESLint config, and hardened HTTP security. This is prerequisite plumbing for all application features.

## Requirements

### Requirement: PostgreSQL backend on Supabase

The system MUST use PostgreSQL hosted on Supabase as its only database, connected through Prisma 7 with the `@prisma/adapter-pg` driver adapter. The application MUST connect through the Supavisor transaction pooler for runtime queries and MUST run migrations against the direct Postgres connection. Database changes MUST be versioned with in-repo Prisma migrations.

#### Scenario: Fresh Postgres migration applies cleanly

- GIVEN a new Supabase project and an empty migration history
- WHEN `prisma migrate` runs against the direct connection
- THEN all schema v2 migrations apply AND the app queries the database through the pooler

### Requirement: Prisma 7 generated client

The system MUST use the `prisma-client` generator with output to `generated/prisma`, and `lib/db/prisma.ts` MUST import the client from that generated path using the PrismaPg adapter. The system MUST NOT import PrismaClient from `@prisma/client`.

#### Scenario: Runtime client serves a real query

- GIVEN the app is running against Supabase Postgres
- WHEN a repository function reads a row
- THEN the query succeeds through the pooler AND the row is returned

### Requirement: Audit-clean dependencies

The system MUST clear all critical and high `npm audit` findings by upgrading direct dependencies: Next.js to the latest 15.x release and Vitest to a current version. The system MUST keep the Next.js major at 15 for this change.

#### Scenario: Audit passes

- GIVEN a clean install
- WHEN `npm audit` is run
- THEN no critical or high severity vulnerabilities are reported

### Requirement: Flat ESLint config

The system MUST provide `eslint.config.mjs` using the flat config format with `eslint-config-next/flat`. The `lint` script MUST run `eslint .` and MUST NOT use the deprecated `next lint` command.

#### Scenario: Lint runs without config error

- GIVEN the flat config in place
- WHEN `npm run lint` is executed
- THEN ESLint 9 runs over the codebase without config-format errors

### Requirement: Security headers

The system MUST send security headers on every response via `next.config.mjs`: CSP, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security` in production. The CSP MUST not break required inline resources in the admin UI.

#### Scenario: Headers present on a page

- GIVEN a running production build
- WHEN a catalog page is requested
- THEN the response includes the configured security headers

### Requirement: Image remote pattern

The system MUST configure `next.config.mjs` remotePatterns to allow images from the Supabase Storage `products` bucket.

#### Scenario: Admin product image renders

- GIVEN an image stored in the Supabase `products` bucket
- WHEN a catalog page renders it with next/image
- THEN the image loads without a remote-pattern error
