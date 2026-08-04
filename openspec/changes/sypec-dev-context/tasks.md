# Tasks: sypec-dev-context

## Review Workload Forecast

- **Estimated changed lines**: ~700-800 (docs + config, no product code)
- **400-line budget risk**: High
- **Chained PRs recommended**: Yes (docs-heavy change; single PR would exceed budget)
- **Decision needed before apply**: Yes — see delivery strategy in orchestrator

## Delivery Plan (user-approved)

- **delivery_strategy**: `ask-on-risk` → split approved
- **chain_strategy**: `stacked-to-main` (each PR merges to main in order)
- **Slices**:
  - **Slice 1** (`docs-context`): T1.1, T1.2, T1.3, T1.4 — CLAUDE.md, AGENTS.md, README section (~150-200 lines) — ✅ applied
  - **Slice 2** (`standards`): T2.1, T2.2, T2.3, T3.1 — docs/standards/* + performance command (~300 lines) — ✅ applied
  - **Slice 3a** (`style: prettier baseline`): `npm run format` over the 42 pre-existing files (801+/473-) — user-approved baseline so CI `format:check` passes. Merged BEFORE Slice 3b.
  - **Slice 3b** (`quality-pipeline`): T4.1–T4.5, T5.1–T5.3 — prettier/lint-staged/husky/CI + final verification (~200 lines) — ✅ applied
- Each slice merged to main in order; verification per slice; no size:exception needed (baseline explicitly approved).

## Task Groups

### Group 1: Context docs (T1.1–T1.4)

- [x] **T1.1** Create `CLAUDE.md` (root) per design §1: Project, Stack table, Structure tree, Non-negotiable architecture rule, Conventions, Active pending items, New-session checklist, Tools, Standards links.
- [x] **T1.2** Create `AGENTS.md` (root) per design §2: condensed context (~40 lines) + workflow + link to CLAUDE.md.
- [x] **T1.3** Add short "Development standards" section to `README.md` linking `docs/standards/`.
- [x] **T1.4** Verify: `CLAUDE.md` and `AGENTS.md` match current repo state (scripts, env vars, structure).

### Group 2: Standards (T2.1–T2.3)

- [x] **T2.1** Create `docs/standards/TESTING.md` per design §3 (philosophy, pre/post checklist, manual QA, per-layer, DoD).
- [x] **T2.2** Create `docs/standards/SECURITY.md` per design §4 (OWASP, Zod boundary, httpOnly+CSRF, secrets fail-fast, Supabase RLS "in transition", PR checklist).
- [x] **T2.3** Create `docs/standards/DOCUMENTATION.md` per design §5 (single source of truth, change-type→doc table, 6-step flow, decision log format, checklist).

### Group 3: Performance command (T3.1)

- [x] **T3.1** Create `.claude/commands/performance-optimization.md` per design §6 (DB/algorithmic/memory/cache categories; report format file:line+impact+fix; report-only rule).

### Group 4: Quality pipeline (T4.1–T4.5)

- [x] **T4.1** Add devDeps `prettier` + `lint-staged` to `package.json` and run `npm install` (lockfile update).
- [x] **T4.2** Add scripts `format`, `format:check`, `check` to `package.json`.
- [x] **T4.3** Create `.prettierrc.json` (semi false, singleQuote, printWidth 100, trailingComma es5, endOfLine lf) and `lint-staged.config.mjs`.
- [x] **T4.4** Create `.husky/pre-commit` hook: `npx lint-staged && npm test` (run `npm pkg set` or husky init as needed).
- [x] **T4.5** Create `.github/workflows/ci.yml` per design §8 (push [master, main] + PR → npm ci → format:check → lint → test).

### Group 5: Final verification (T5.1–T5.3)

- [x] **T5.1** Run `npm run format` then `npm run format:check` — no diffs remain.
- [x] **T5.2** Run `npm test` and `npm run lint` — all green.
- [x] **T5.3** Verify git status: only new files + package.json/lockfile modified; no product source touched.

## Notes for apply

- DO NOT modify: `prisma/`, `src/features/*` product code, `src/lib/auth`, `src/lib/db` — foundations scope.
- DO NOT replace `next lint` script (deprecated; foundations Phase 0).
- Order: Group 1 → 2 → 3 → 4 → 5. Group 5 is the final gate.
- Husky: use `npx husky init` if husky package absent, else add hook file directly.
