# Testing Standard (Sypec)

## Philosophy

Prevention > automation > repeatability. Tests prove behavior, not implementation. Sypec runs **strict TDD**: write the failing test first, then implement. The gate is `npm test` (Vitest, node env, `tests/**/*.test.ts`).

## Scope of tests

- Pure logic only: calculations, formatters, message builders, validations (Zod schemas) — the modules in `src/features/{domain}/` and `src/utils/`.
- UI components are NOT unit-tested in this repo (no jsdom configured). Keep logic out of components so it stays testable.
- Integration/E2E: not configured. Use `npm run build` + manual QA for the app shell.

## Mandatory pre-change checklist

- [ ] Read the change's spec/design/tasks (`openspec/changes/`) before coding.
- [ ] Run baseline: `npm test` is green before starting.
- [ ] Write the failing test first for the new behavior (red), then implement (green).

## Mandatory post-change checklist

- [ ] `npm test` passes.
- [ ] `npm run build` passes.
- [ ] `npx tsc --noEmit` passes (type check).
- [ ] No debug logs, `console.log`, or commented-out code left behind.
- [ ] New pure logic has tests covering normal, boundary, and invalid inputs.

## Manual QA guidance

### Happy path

- Complete the main flows: browse catalog → product detail → add to cart → build order → WhatsApp message.

### Boundary cases

- Min/max prices (0, negative, huge), empty cart, empty product list, missing fields, `null`/`undefined` inputs, special characters in names/descriptions, very long strings.

### Invalid cases

- Invalid/negative quantities, malformed slugs, unknown product slugs, invalid Zod payloads → expect validation errors, not crashes.

### Per-layer verification

| Layer          | Verify                                                      |
| -------------- | ----------------------------------------------------------- |
| Pure logic     | Unit tests + boundary/invalid cases                         |
| UI states      | Loading, error, and empty states on every list/detail page  |
| Server actions | Auth enforced, Zod rejects bad input, no data leaks         |
| DB (Prisma)    | Migrations apply, seed runs, queries return expected shapes |
| Performance    | N+1 absent, indexes on hot columns, pagination on lists     |

## Definition of Done

- [ ] Tests written first (red → green) for all new pure logic.
- [ ] `npm test`, `npm run build`, `npx tsc --noEmit` all pass.
- [ ] Manual QA: happy path + boundary + invalid cases exercised.
- [ ] No regressions in existing tests.
- [ ] No debug artifacts or dead code.
