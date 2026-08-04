# Design: sypec-dev-context

## Overview

This change adds the developer-context layer for Sypec as a set of new markdown/config files. Design decisions below give concrete outlines, formats, and integration points. All artifacts are additive; the only existing file modified is `package.json` (devDeps + scripts).

## Architecture Decisions

### AD-1: Two-layer context (CLAUDE.md + AGENTS.md)

- `CLAUDE.md`: full operational context for humans and Claude Code.
- `AGENTS.md`: condensed shared context for other AI agents (Codex, etc.), referencing CLAUDE.md for detail.
- Rationale: mirrors validated pattern from cotizador-tajy; avoids duplicating the full doc per agent tool.
- Decision log entry required in `docs/standards/DOCUMENTATION.md` (format below).

### AD-2: Standards live in `docs/standards/`

- Three files: `TESTING.md`, `SECURITY.md`, `DOCUMENTATION.md`.
- CLAUDE.md links to them (single source of truth) — no restating policy bodies inside CLAUDE.md.
- Migration-sensitive sections are marked `> In transition: arrives with sypec-foundations`.

### AD-3: Quality pipeline is additive, not a rewrite

- Add prettier + lint-staged + husky pre-commit + CI workflow.
- Do NOT replace `next lint` (deprecated) — that is foundations Phase 0 scope; document deprecation in CLAUDE.md.
- `check` script = `format:check && lint && test` for parity with CI.

### AD-4: Performance command is report-only

- `.claude/commands/performance-optimization.md` defines categories, report format, and the explicit rule: no auto-fixes without confirmation.

## Component Design

### 1. `CLAUDE.md` (root)

Sections, in order:

1. **Project** — one paragraph: Sypec, construction catalog, Asunción, B2B/B2C, WhatsApp orders, admin panel.
2. **Stack** — table:
   | Layer      | Tech                                                   |
   | ---------- | ------------------------------------------------------ |
   | Framework  | Next.js 15 (App Router)                                |
   | UI         | React 19, Tailwind 3.4                                 |
   | Language   | TypeScript 5.6 strict                                  |
   | ORM        | Prisma 5 (SQLite dev; Postgres/Supabase in transition) |
   | State      | Zustand 5 (client cart)                                |
   | Validation | Zod 3                                                  |
   | Tests      | Vitest 2 (strict TDD via `npm test`)                   |
3. **Structure** — commented tree of `src/` (app, components/ui, features/{admin,cart,catalog,orders}, hooks, lib/{auth,db,validations}, types, utils) + prisma/, tests/, public/.
4. **Non-negotiable architecture rule** — bold single line: pure logic separated from React components; `features/{domain}/`; server actions in `actions.ts`.
5. **Conventions** — alias `@/*`; Gs integer prices formatted `Gs 5.000.000`; tests in `tests/` pure logic, Vitest node env; strict TDD; English artifact language; conventional commits (no AI attribution).
6. **Active pending items affecting code** — bullet list: `next lint` deprecated (foundations replaces it); SQLite→Supabase migration in progress; env vars list; README links.
7. **New-session checklist** — npm install; cp .env.example .env; prisma generate/migrate/seed; npm test; npm run dev.
8. **Tools** — CodeGraph (structural queries before searches), Engram (persistent memory), MCP if configured.
9. **Standards links** — docs/standards/TESTING.md, SECURITY.md, DOCUMENTATION.md.

### 2. `AGENTS.md` (root)

- Condensed: project one-liner, stack one-liner, structure summary, architecture rule, workflow (understand arch → consult CodeGraph/Engram → avoid duplication → plan → test before done), link to CLAUDE.md.
- Max ~40 lines.

### 3. `docs/standards/TESTING.md`

Sections:

1. Philosophy: prevention > automation > repeatability; strict TDD active (`npm test`, Vitest).
2. Mandatory pre-change checklist (read specs, run baseline tests, write failing test first).
3. Post-change checklist (tests pass, build, tsc --noEmit, no debug logs).
4. Manual QA: happy path, boundary (min/max/null/empty/special chars), invalid cases; per layer: pure logic, UI states (loading/error/empty), DB.
5. Definition of Done checklist.

### 4. `docs/standards/SECURITY.md`

Sections:

1. Principles: OWASP-oriented; never trust frontend/query params/body/headers.
2. Validation: Zod at the boundary (server actions, API).
3. Auth (current): httpOnly cookie session (admin); CSRF origin checks; hash dummy timing protection; no token in localStorage.
4. Secrets: fail-fast at startup; no secrets/tokens in logs; `.env` not committed.
5. Data (in transition): Supabase RLS default-deny + service key backend-only arrives with sypec-foundations.
6. PR security checklist.

### 5. `docs/standards/DOCUMENTATION.md`

Sections:

1. Single source of truth rule.
2. Table: change type → doc to update (feature → CLAUDE.md pending/README; architecture → docs/DECISIONS.md; security → SECURITY.md; quality → TESTING.md/CI; SDK/tooling → stack table).
3. 6-step update flow.
4. Decision log format: `### YYYY-MM-DD — Title` + motivation/impact/date/alternatives.
5. Documentation checklist + DoD.

### 6. `.claude/commands/performance-optimization.md`

Frontmatter: name, description. Body:

- Categories: DB queries (N+1, duplicated, missing indexes, SELECT * without pagination, transactions), algorithmic (nested loops → Map/Set, .find()/.filter() in loops), memory (unclosed instances, listeners/timers, caches without eviction), cache (consistent use + correct invalidation — stale-cache worse than no cache).
- Report format: `file:line` + concrete impact (query count, ms, memory) + proposed fix respecting architecture.
- Rule: report only; no auto-fixes without confirmation.

### 7. Quality tooling

- `package.json` additions:
  - devDeps: `prettier`, `lint-staged`
  - scripts: `format` = `prettier . --write`; `format:check` = `prettier . --check`; `check` = `npm run format:check && npm run lint && npm test`
- `lint-staged.config.mjs`: `"*.{js,ts,tsx,json,md,yml,yaml}"` → `prettier --write`; `"*.{js,ts,tsx}"` → `eslint --fix` (flat config target; current `next lint` left intact).
- `.husky/pre-commit`: `npx lint-staged && npm test`.
- `.prettierrc.json`: `{ "semi": false, "singleQuote": true, "printWidth": 100, "trailingComma": "es5", "endOfLine": "lf" }` (parity with cotizador-tajy style).

### 8. `.github/workflows/ci.yml`

```yaml
name: CI
on:
  push: { branches: [master, main] }
  pull_request:
jobs:
  ci:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npm run format:check
      - run: npm run lint
      - run: npm test
```

Note: branch is `master` (repo remote is `fenix1050/sypec`, default branch master). Keep `[master, main]` for safety.

## Integration & Conflicts

- No conflict with sypec-foundations: foundations modifies schema/auth/infra/package.json; this change only adds files + devDeps. If both land, package.json merges cleanly (different deps).
- `.gitignore`: confirm `.husky/_` and node_modules excluded (default fine).
- README: add short "Development standards" section linking docs/standards (README is the human entry point).

## Rollback

Delete created files (CLAUDE.md, AGENTS.md, docs/standards/_, .claude/commands/_, .husky/*, lint-staged.config.mjs, .prettierrc.json, .github/workflows/ci.yml) and revert package.json. No migration/data impact.
