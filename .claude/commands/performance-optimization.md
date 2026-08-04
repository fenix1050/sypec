---
name: performance-optimization
description: Analyze performance issues by category and report findings with impact. Does NOT apply fixes automatically.
---

# Performance Optimization Analysis

Analyze the codebase (or a given feature/area) for performance issues by category. Report findings only — do NOT apply fixes without explicit confirmation.

## Categories

### 1. DB queries (Prisma)

- **N+1**: relations loaded in a loop (missing `include`/`select`/`prisma findMany` with nested relations). Count the actual queries.
- **Duplicated queries**: the same query executed more than once per request; hoist/reuse results.
- **Missing indexes**: `where`/`orderBy`/`unique` on hot columns without indexes (`prisma/schema.prisma`).
- **`SELECT *` without pagination**: list queries without `take`/`skip` or cursor pagination; check `findMany` on unbounded tables.
- **Unnecessary columns**: fetching full rows when `select` would suffice.
- **Transactions**: missing `$transaction` where atomicity matters; accidental serialization of hot paths.

### 2. Algorithmic efficiency

- Nested loops over collections → replace with `Map`/`Set` (e.g., building a lookup inside a loop).
- `.find()`/`.filter()`/`.includes()` inside loops → precompute a map once.
- Event-loop blocking: heavy synchronous computation in request handlers → chunk/offload where appropriate.

### 3. Memory

- Unclosed instances (DB clients, timers, listeners, intervals) — especially in long-lived processes.
- Caches without eviction: unbounded `Map`/`WeakMap`/module-level caches that never invalidate.
- Large objects retained by closures after use.

### 4. Caching

- Consistent cache usage across identical code paths (same key, same TTL).
- **Correct invalidation**: stale-cache bugs are worse than not caching at all — always define when/how entries are invalidated (on write, on TTL, on event).

## Report format

For each finding, report:

```
[Category] file:line — description
Impact: concrete impact (e.g., "N+1: 3 products → 1+3N queries = 10 queries per request instead of 1")
Fix: proposed fix that respects the existing architecture (pure logic in features/, server actions in actions.ts)
```

## Rules

- **Report only.** Do not modify code automatically.
- Present findings to the developer for confirmation before any fix.
- Respect existing architecture: pure logic stays in `src/features/{domain}/`, infrastructure in `src/lib/`.
