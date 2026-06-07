---
authority: immutable
review-cycle: never
retention: permanent
staleness-threshold: 365d
tags:
  - requirements/core
  - constraints/non-negotiable
last-reviewed: 2026-06-06
compaction_generation: 0
source_type: canonical
confidence: high
lineage: []
---

# Project Brief

**Last Updated**: 2026-06-06

> **Status (2026-06-06):** Scaffolding stage only — Vite + TypeScript project is initialized but no timer code exists yet. src/ is the unmodified Vite vanilla-ts starter template.

## Core Purpose

GrillTimer is a browser-based BBQ/grill timer app. It helps a griller track cook times for multiple items on the grill simultaneously — without losing track of what's done, what's resting, and what still needs time. No login, no server, no backend.

## Non-Negotiable Constraints

### Technical Constraints
- Client-only — no backend, no database, no external API calls
- Must run in a modern browser (Chrome/Edge minimum)
- No user accounts or cloud sync
- No external dependencies beyond the Vite/TS build toolchain

### User Experience
- Must work on desktop and mobile (responsive)
- Timer state must survive a page refresh (localStorage)
- Readable outdoors (high contrast, large text)

## Key Goals

### Phase 1 (Current)
- [x] Scaffold Vite + TypeScript project
- [ ] Basic single timer (start, pause, reset)
- [ ] Multiple simultaneous timers
- [ ] Timer labels (e.g., "Chicken thighs", "Corn")

### Phase 2 (Next)
- [ ] Preset cook times by meat/food type
- [ ] Alert when timer hits zero (sound + visual)
- [ ] "Rest" mode (tracks resting time after cooking)

### Future
- [ ] Custom presets (user-defined meat types + times)
- [ ] Session history (what I cooked and how long)

## Out of Scope

- User accounts / cloud sync
- Recipe management
- Temperature tracking (separate concern)
- Mobile app (PWA potential later, not now)
