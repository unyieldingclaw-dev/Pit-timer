---
authority: stable
review-cycle: 30d
retention: permanent
staleness-threshold: 90d
tags:
  - stack/frontend
  - env/tools
last-reviewed: 2026-06-06
compaction_generation: 0
source_type: canonical
confidence: high
lineage: []
---

# Technical Context & Stack

**Last Updated**: 2026-06-06

## Development Environment

| Component | Value |
|-----------|-------|
| OS | Windows |
| Shell | PowerShell |
| IDE | Cursor / Claude Code |
| Package Manager | pnpm |
| Memory Bank | PMB v1.0.1 |

## Stack

### Frontend (only — no backend)
- **Language**: TypeScript 6.0.3
- **Build Tool**: Vite 8.x
- **Template**: `vanilla-ts` (no React — keep it lean; src/ is the unmodified Vite starter template)
- **UI**: Vanilla CSS (no framework — timer UIs don't need one)
- **Storage**: localStorage (planned — persist timers across refreshes, not yet implemented)
- **Notifications**: Web Audio API beep + visual flash (planned, not yet implemented)

### No Backend
- No server, no database, no API
- All state lives in localStorage
- No environment variables needed

## Development Workflow

### Start Dev Server
```powershell
pnpm dev
```

### Build
```powershell
pnpm build
pnpm preview
```

## Deployment

- **Target**: GitHub Pages (or Netlify — TBD)
- **Build output**: `dist/`
- **No CI/CD yet** — manual deploy for now
