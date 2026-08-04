# Documentation Standard (Sypec)

## Principle

**The documentation is part of the code.** Every change that affects behavior, architecture, security, or workflow must update the corresponding doc in the same change. Documentation lives close to the code it describes.

## Single source of truth

- `CLAUDE.md` / `AGENTS.md` — operational context (summary, links).
- `README.md` — human entry point (setup, verification, admin).
- `docs/standards/` — policies (testing, security, documentation).
- `openspec/changes/<change>/` — SDD artifacts per change (proposal, spec, design, tasks, reports).
- `openspec/specs/` — applied capability specs (source of truth for requirements).
- Link instead of copying: CLAUDE.md references standards; README references standards; no duplicated bodies.

## Which doc to update (change-type → doc)

| Change type                | Doc to update                                                                       |
| -------------------------- | ----------------------------------------------------------------------------------- |
| New feature / behavior     | Change spec + README if user-facing; CLAUDE.md pending-items if it affects workflow |
| Architecture / structure   | `openspec` design + decision log (below) + CLAUDE.md structure section              |
| Security change            | `docs/standards/SECURITY.md` + CLAUDE.md pending-items                              |
| Testing / quality change   | `docs/standards/TESTING.md` + CI/docs as needed                                     |
| Dependency / tooling / SDK | CLAUDE.md stack table + README if relevant                                          |
| Environment / deployment   | README + `.env.example`                                                             |
| Business rule              | Change spec + relevant feature doc                                                  |

## Mandatory update flow (6 steps)

1. Identify affected docs from the table above.
2. Update the docs in the SAME change/commit as the code.
3. Keep diffs focused: only the sections that changed.
4. Update cross-references (CLAUDE.md links, README links).
5. Record decisions in the decision log if architecture/security-level.
6. Verify: no doc references a removed/renamed path or behavior.

## Decision log

Architecture and security decisions are recorded in `docs/DECISIONS.md` (create when first needed). Format:

```markdown
### YYYY-MM-DD — Title

**Motivation**: why this decision
**Decision**: what was chosen
**Impact**: what it affects (code, ops, security)
**Alternatives**: options considered and why rejected
```

## Documentation checklist

- [ ] All changed behavior reflected in docs.
- [ ] No dead links (paths exist).
- [ ] CLAUDE.md/AGENTS.md still match repo state (scripts, env, structure).
- [ ] Standards referenced, not duplicated.
- [ ] Decisions recorded when architecture/security-level.

## Definition of Done (docs)

- [ ] Every public behavior change has doc coverage.
- [ ] Cross-references verified.
- [ ] No duplicated source of truth.
