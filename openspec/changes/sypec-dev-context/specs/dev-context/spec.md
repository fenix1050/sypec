# Capability: dev-context

## Purpose

Provide the developer-context layer for the Sypec repository: operational context for humans and AI agents (CLAUDE.md/AGENTS.md), engineering standards (testing, security, documentation), a performance analysis command, and an automated quality pipeline (pre-commit + CI). The layer documents the project and hardens the dev workflow without altering product behavior.

## Requirements

### CLAUDE.md (REQ-CLAUDE-*)

- REQ-CLAUDE-01: MUST exist at repository root as `CLAUDE.md` and describe the project in one paragraph (catalog of construction products, B2B/B2C, orders via WhatsApp, admin panel, Paraguay).
- REQ-CLAUDE-02: MUST include a stack table with: Next.js 15 (App Router), React 19, TypeScript 5.6 strict, npm, Prisma 5 (SQLite dev), Zustand 5, Zod 3, Tailwind 3.4, Vitest 2.
- REQ-CLAUDE-03: MUST include a commented folder tree of `src/` (app, components/ui, features/{admin,cart,catalog,orders}, hooks, lib/{auth,db,validations}, types, utils) plus `prisma/`, `tests/`, `public/`.
- REQ-CLAUDE-04: MUST state a non-negotiable architecture rule: pure logic separated from React components; feature folders `features/{domain}/`; server actions in `actions.ts`.
- REQ-CLAUDE-05: MUST document code conventions: alias `@/*` → `src/*`; prices stored as integer guaraníes and formatted `Gs 5.000.000`; tests in `tests/` for pure logic with Vitest node env; strict TDD via `npm test`.
- REQ-CLAUDE-06: MUST list active pending items that affect code, including: `next lint` deprecated (replacement pending in sypec-foundations), SQLite→Supabase migration in progress, env variables `DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, `NEXT_PUBLIC_WHATSAPP_PHONE`.
- REQ-CLAUDE-07: MUST include a new-session checklist: install deps, copy `.env.example`, prisma generate/migrate/seed, run tests, run dev.
- REQ-CLAUDE-08: MUST list available tools (CodeGraph, Engram) and instruct to use them before manual searches.
- REQ-CLAUDE-09: MUST link to the standards docs and README instead of duplicating their content (single source of truth).
- REQ-CLAUDE-10: MUST mark sections affected by the ongoing migration (Supabase/RLS/security headers) as "in transition" pending sypec-foundations.

### AGENTS.md (REQ-AGENTS-*)

- REQ-AGENTS-01: MUST exist at repository root as `AGENTS.md` and provide a condensed version of CLAUDE.md for AI agents.
- REQ-AGENTS-02: MUST include a recommended workflow: understand architecture before coding, avoid duplication, consult CodeGraph/Engram, plan before large changes, test before reporting done.
- REQ-AGENTS-03: MUST NOT duplicate the full CLAUDE.md content; MUST reference it for detail.

### Standards docs (REQ-STD-*)

- REQ-STD-01: MUST create `docs/standards/TESTING.md` including: testing philosophy, mandatory pre/post-change checklist, manual QA guidance (happy path, boundary cases, invalid cases), per-layer verification (logic, UI states, DB), and a Definition of Done.
- REQ-STD-02: MUST create `docs/standards/SECURITY.md` including: OWASP-oriented principles, "never trust the frontend" rule, Zod validation at the boundary, httpOnly cookie + CSRF for admin auth, secrets fail-fast at startup, no secrets/tokens in logs, and a PR security checklist.
- REQ-STD-03: SECURITY.md MUST include an "in transition" note that Supabase RLS with default-deny and service key (backend-only) arrive with sypec-foundations.
- REQ-STD-04: MUST create `docs/standards/DOCUMENTATION.md` including: single source of truth rule, a table mapping change type → doc to update, a 6-step update flow, decision log format (motivation/impact/date/alternatives), and a documentation checklist.

### Performance command (REQ-PERF-*)

- REQ-PERF-01: MUST create `.claude/commands/performance-optimization.md` with analysis categories: DB queries (N+1, duplicated queries, missing indexes, `SELECT *` without pagination, transactions), algorithmic efficiency (nested loops → Map/Set, `.find()`/`.filter()` in loops), memory (unclosed instances, listeners/timers, caches without eviction), and cache (consistent use + correct invalidation).
- REQ-PERF-02: MUST define the report format: file/line + concrete impact + fix respecting existing architecture.
- REQ-PERF-03: MUST state that the command reports findings and does NOT apply fixes automatically without confirmation.

### Quality pipeline (REQ-QA-*)

- REQ-QA-01: MUST add `prettier` and `lint-staged` as devDependencies and `lint-staged.config.*` covering prettier on js/ts/json/md/yml.
- REQ-QA-02: MUST add a `.husky/pre-commit` hook running lint-staged (format + lint) and `npm test`.
- REQ-QA-03: MUST add root scripts: `format` (prettier write), `format:check` (prettier check), `check` (format:check + lint + test).
- REQ-QA-04: MUST create `.github/workflows/ci.yml` running on push to main and pull requests: checkout → node → `npm ci` → `format:check` → `lint` → `test`.
- REQ-QA-05: MUST NOT replace the deprecated `next lint` script in this change (documented in CLAUDE.md; replacement belongs to sypec-foundations).
- REQ-QA-06: MUST keep the change purely additive: no product source file modified.

## Scenarios

### SC-1: Fresh developer starts a session

**Given** a clone of the Sypec repo with no `.env`
**When** the developer follows the CLAUDE.md new-session checklist (npm install, copy .env.example, prisma generate/migrate/seed, npm test, npm run dev)
**Then** the app runs locally and `npm test` passes

### SC-2: AI agent consults project context

**Given** AGENTS.md present and CLAUDE.md present
**When** an AI agent needs to understand the architecture before editing
**Then** it finds stack, structure, conventions, pending items, and tool guidance without reading the whole codebase

### SC-3: N+1 report produced without code changes

**Given** the performance-optimization command available
**When** a developer runs it on a feature with an N+1 query
**Then** the report names the file/line, the concrete impact (query count), and a proposed fix — and no code is modified automatically

### SC-4: Pre-commit quality gate

**Given** a modified source file with a formatting violation and a failing test
**When** the developer attempts to commit
**Then** the pre-commit hook blocks the commit and reports formatting/lint/test failures

### SC-5: CI green on push

**Given** `.github/workflows/ci.yml` and a push to main
**When** the push triggers the workflow
**Then** format:check, lint, and test run in order and the workflow reports success only if all pass

### SC-6: Standards referenced, not duplicated

**Given** CLAUDE.md present and `docs/standards/` present
**When** a developer needs the testing policy
**Then** CLAUDE.md links to `docs/standards/TESTING.md` instead of restating it

### SC-7: Migration sections marked in transition

**Given** sypec-foundations not yet merged
**When** a developer reads SECURITY.md and CLAUDE.md
**Then** Supabase/RLS/service-key sections are explicitly marked "in transition" pending foundations

### SC-8: No product code touched

**Given** the change applied
**When** diffing against the base branch
**Then** the only modified existing file is `package.json` (devDeps + scripts) and all other additions are new files
