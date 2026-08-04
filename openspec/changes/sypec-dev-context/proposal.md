# Proposal: sypec-dev-context

## Intent

Sypec has no developer-context layer: no `CLAUDE.md`, no `AGENTS.md`, no standards, no quality pipeline. This change creates that layer modeled on proven patterns from another repo of the owner (cotizador-tajy), adapted to Sypec's real stack (Next 15 + Prisma 5 + Vitest + strict TDD). Complementary to `sypec-foundations` — it documents the project and hardens the dev workflow, it does NOT touch product logic.

## Scope

### In Scope

1. **`CLAUDE.md`** — operational context: what the project is, stack table, folder tree, non-negotiable architecture rule, code conventions, active pending items that affect code, new-session checklist, available tools (CodeGraph/Engram/MCP).
2. **`AGENTS.md`** — shared AI-agent context: condensed CLAUDE.md + recommended workflow before touching code.
3. **`docs/standards/TESTING.md`** — testing policy adapted: layer-by-layer checklist, manual QA (happy path / boundary / invalid), Definition of Done.
4. **`docs/standards/SECURITY.md`** — security policy adapted: OWASP-oriented, Zod validation at the boundary, httpOnly cookie + CSRF, secrets fail-fast, "in transition" notes for Supabase RLS/service-key pending in foundations.
5. **`docs/standards/DOCUMENTATION.md`** — documentation policy: which doc to update per change type, decision log, single source of truth.
6. **`.claude/commands/performance-optimization.md`** — performance analysis command: N+1, missing indexes, duplicated queries, missing pagination, loops→Map/Set, cache invalidation; report file+line+impact; NO auto-fixes without confirmation.
7. **Quality tooling** — `prettier` + `lint-staged` + `.husky/pre-commit` (format+lint+tests), root scripts `format` / `format:check`, minimal flat eslint config alignment note.
8. **`.github/workflows/ci.yml`** — format:check → lint → test on push/PR.
9. **(Optional, decided in design/tasks)** `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, release-please.

### Out of Scope

- Business logic, Prisma schema, auth (that is `sypec-foundations`).
- SQLite→Supabase migration (foundations).
- Replacing deprecated `next lint` (foundations Phase 0 replaces it with `eslint.config.mjs`; this change only documents the deprecation).
- Branding/design skills (no brand decision yet).
- Changing existing scripts beyond adding quality devDeps/scripts.

## Capabilities

No new product capabilities. This change introduces a NEW meta-capability:

### New Capability

- `dev-context`: developer context, standards, and quality pipeline (CLAUDE.md, AGENTS.md, docs/standards, performance command, husky/lint-staged, CI).

### Modified Capabilities

None. Does not alter existing specs (admin-auth, admin-panel, catalog, infrastructure, orders, site-settings).

## Approach

1. Model `CLAUDE.md`/`AGENTS.md` on the validated cotizador-tajy structure, rewritten for Sypec's stack and domain (construction catalog, Gs integer prices, WhatsApp orders, Vitest strict TDD).
2. Port the `performance-optimization` command adapted to Prisma/Next (N+1 via `include`/`select`, index checks, pagination).
3. Adapt the three standards to the domain (cart/orders/admin/WhatsApp — no insurance policies/PDFs).
4. Add prettier + lint-staged + husky pre-commit + CI with minimal config; `check` script = format:check + lint + test.
5. Single source of truth: CLAUDE.md links docs, does not duplicate them; marks Supabase/RLS sections as "in transition" pending foundations.

## Affected Areas

| Area                                           | Impact   | Description                                                               |
| ---------------------------------------------- | -------- | ------------------------------------------------------------------------- |
| `CLAUDE.md`, `AGENTS.md`                       | New      | Developer/AI context                                                      |
| `docs/standards/*.md`                          | New      | TESTING, SECURITY, DOCUMENTATION policies                                 |
| `.claude/commands/performance-optimization.md` | New      | Performance analysis command                                              |
| `.husky/pre-commit`, `lint-staged.config.*`    | New      | Pre-commit quality gate                                                   |
| `.github/workflows/ci.yml`                     | New      | CI format→lint→test                                                       |
| `package.json`                                 | Modified | devDeps (prettier, lint-staged) + `format`/`format:check`/`check` scripts |

## Risks

| Risk                                                                       | Likelihood | Mitigation                                                                                            |
| -------------------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------------- |
| SECURITY.md/CLAUDE.md drift when foundations lands (Supabase, eslint flat) | Med        | Mark "in transition" sections; CLAUDE.md links docs instead of duplicating; revisit after foundations |
| Deprecated `next lint` referenced in docs                                  | Med        | Document deprecation explicitly; foundations replaces it                                              |
| Dead docs                                                                  | Med        | DOCUMENTATION.md table + update rule; session-log pattern from cotizador-tajy                         |
| Sub-agent runtime issues during SDD phases                                 | Low        | Orchestrator inline fallback; artifacts persisted to Engram + openspec                                |

## Rollback Plan

- Purely additive change (new files + quality devDeps/scripts). Rollback = delete created files and revert `package.json` changes. Zero impact on production code or data.

## Dependencies

- `prettier` and `lint-staged` as devDependencies (npm).
- No external services; no Supabase dependency.
- Must NOT block `sypec-foundations`; designed to coexist.

## Success Criteria

- [ ] `CLAUDE.md` + `AGENTS.md` exist, accurate against current repo state
- [ ] `docs/standards/` has TESTING, SECURITY, DOCUMENTATION with DoD/checklists
- [ ] `.claude/commands/performance-optimization.md` exists
- [ ] Pre-commit runs format+lint+tests; CI green on push/PR
- [ ] `npm run check` passes (format:check + lint + test)
- [ ] No existing specs or foundations artifacts modified
