# GrillTimer

A browser-based BBQ timer web app for tracking multiple items on the grill simultaneously — no login, no server, no backend.

## Project Goal

Help a griller track cook times for multiple items at once (e.g., chicken thighs, corn, ribs) without losing track of what's done, what's resting, and what still needs time. All state lives in the browser.

## Tech Stack

| Component | Version |
|-----------|---------|
| Language | TypeScript 6.0.3 |
| Build Tool | Vite 8.x |
| Template | vanilla-ts (no framework) |
| Storage | localStorage (planned) |
| Package Manager | pnpm |

## Current Status

**Early scaffolding.** The Vite + TypeScript project is initialized but `src/` contains the unmodified Vite vanilla-ts starter template. No timer code exists yet.

- [x] Vite + TypeScript scaffold (`pnpm install` complete)
- [x] Memory bank populated
- [ ] Basic single timer (start, pause, reset)
- [ ] Multiple simultaneous timers
- [ ] Timer labels and localStorage persistence

## Commands

```powershell
npm run dev      # start dev server (localhost:5173)
npm run build    # production build to dist/
npm run preview  # preview the production build locally
```

Or with pnpm:

```powershell
pnpm dev
pnpm build
pnpm preview
```
