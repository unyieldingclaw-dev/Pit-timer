---
authority: stable
review-cycle: 90d
retention: permanent
staleness-threshold: 180d
tags:
  - architecture/decisions
  - patterns/code
  - anti-patterns
last-reviewed: 2026-06-06
compaction_generation: 0
source_type: canonical
confidence: high
lineage: []
---

# System Patterns & Architecture Decisions

**Last Updated**: 2026-06-06

> **Status**: Scaffolding stage. No timer code exists yet. Patterns below reflect decisions made; implementation sections will be filled as features are built.

## Architecture Patterns

### Vanilla TypeScript SPA (no framework)

**Decision**: Build with vanilla TypeScript — no React, Vue, or other framework.

**Rationale**:
- Timer UI has no complex component hierarchy that would justify a framework
- Eliminates unnecessary bundle overhead
- Aligns with projectbrief.md constraint: no dependencies beyond Vite/TS toolchain

**Current structure** (Vite starter template, unmodified):
```
src/
  main.ts       — entry point (placeholder Vite template)
  counter.ts    — placeholder (to be replaced with timer logic)
  style.css     — global styles (to be replaced)
```

### Client-Only, No Backend

**Decision**: All state in localStorage; no server, no database, no external API.

**Rationale**: projectbrief.md non-negotiable constraint. Enables offline use and zero-cost deployment.

## Code Patterns

_No patterns established yet — project is in scaffolding stage. This section will be filled as Phase 1 is implemented._

## Frontend Patterns

### State Management

**Pattern**: localStorage for timer state persistence (planned — not yet implemented).

### Theme / Styling

**Pattern**: Vanilla CSS, high-contrast, large text for outdoor readability (planned).

## Git & Version Control

### Commit Message Format

```
<type>: <short description>

Types: feat, fix, chore, docs, refactor, test, style
```

### Branch Strategy

- `master` — main development branch (single branch during scaffolding)
- `feature/*` — feature branches when Phase 1 work begins

## Never Do This

- Never add external runtime dependencies beyond Vite/TS toolchain (projectbrief.md)
- Never add a backend, database, or external API calls
- Never force push to master/main
- Never commit secrets or credentials
- Never hardcode colors — use CSS variables for the outdoor-readable theme
