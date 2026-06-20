# Project Instructions for Claude — GrillTimer

This file provides instructions for Claude Code. Read this file and all files in `memory-bank/` at the start of every conversation.

## Memory Bank

At the start of every conversation, and again after any context compaction, silently read ALL files in `memory-bank/` to restore full project context:

1. `memory-bank/projectbrief.md` - Non-negotiable requirements and constraints
2. `memory-bank/systemPatterns.md` - Architecture decisions and patterns to follow
3. `memory-bank/techContext.md` - Tech stack, dependencies, environment
4. `memory-bank/activeContext.md` - Current focus and next steps
5. `memory-bank/progress.md` - What's complete and planned

**Authority order (higher tier governs in any conflict):**
`projectbrief.md` (immutable) > `systemPatterns.md` / `techContext.md` (stable) > `activeContext.md` (volatile) > `progress.md` (accumulating). When files contradict each other, surface the conflict — do not silently reconcile.

**Rules:** Never ask for info already in Memory Bank. Never violate projectbrief.md. Always follow systemPatterns.md. After completing any significant task or multi-file change, update the relevant memory-bank files before continuing to new work.

## Memory Bank Update Protocol

At the end of each session, update these two files:

- `memory-bank/activeContext.md` — update "Current Focus" and recent decisions
- `memory-bank/progress.md` — add completed work; advance the Planned/Backlog table

In both files, set the frontmatter `last-reviewed` key to today's date (`YYYY-MM-DD`).

## Compaction Recovery

Claude Code auto-compacts at 40%. **If you observe a compaction summary:** Re-read ALL `memory-bank/` files immediately, summarize recovered context to the user, confirm where to resume if mid-task. **Do not continue from memory alone.**

## Task Contract Protocol

Before starting any multi-file task, propose a task contract and wait for approval:

**When a contract is required:** Any task touching 4 or more files, or touching sensitive domains (auth, payments, data deletion, CI changes, schema migrations). Skip for: single-file edits, typos, config-value changes, changes clearly <20 lines.

**Proposal format:**
```
**Task Contract Proposal**

Task: <one-sentence description>

Scope:
- <file or path> (<operation>)

Type "approved" to begin, or tell me what to adjust.
```

**On "approved":** Write `.claude/contracts/active-task.json`. Set `expires_at` to 8 hours from now.

**On completion:** Update `status` to `"complete"` in the contract file and note it in the conversation.

**Cancelling:** If the user says "cancel contract" or "stop" mid-task, write `"status": "cancelled"` to the contract file.

---

## About Me

- **Name:** Eric Nolan — `kcnolanjunk@gmail.com`
- **Devices:** iPhone 16 Pro Max (iOS 26) · Wife's Samsung Galaxy S26+
- **No Mac** — iOS builds happen via Expo EAS Build on Windows, not local Xcode
- **Experience:** Minor JavaScript / React — transfers well to React Native; not a seasoned developer
- **Deployment preference:** Personal use only — no App Store, no public distribution

---

## Environment & Tooling

- **OS:** Windows (primary dev machine)
- **Local GrillTimer folder:** `C:\Users\Mizzo\Claude\GrillTimer`
- **Claude Code:** Web app (`code.claude.ai`) — remote execution environment, not local
- **Build tool:** Expo EAS Build (cloud builds for both iOS and Android)
- **Version control:** GitHub — `unyieldingclaw-dev` org

### Connected MCP Servers
| Server | Use |
|---|---|
| Google Drive | File storage — read/write project files between sessions |
| Google Calendar | Scheduling |
| GitHub | Repo management, PRs, issues |
| Notion | Notes / docs |
| Zapier | Automation integrations |
| Gamma | AI-generated presentations/docs |
| Context7 (library docs) | Live library/SDK documentation lookups |
| Microsoft Learn | Azure / Microsoft docs |

---

## Active Projects

### GrillTimer (React Native + Expo)
- **Status:** Prototype validated ✅ — ready to scaffold native app
- **Prototype files:** `GrillTimer.jsx` + `GrillTimer_Handoff.md` in this repo
- **Repo:** `unyieldingclaw-dev/Pit-timer`, branch `main`
- **Next step:** New Claude Code session on this repo → read `GrillTimer_Handoff.md` → use the opening prompt at the bottom (both `GrillTimer.jsx` and `GrillTimer_Handoff.md` are already in the repo — no manual pasting needed)
- **Priority build order:**
  1. Silent mode override (iOS AVAudioSession / Android NotificationChannel) ← MOST CRITICAL
  2. Background timers (expo-task-manager + AsyncStorage timestamps)
  3. Push notification alarms (expo-notifications)
  4. Lock screen countdown
  5. Home screen widget (after V1 is solid)
  6. Apple Watch (V2)

### PitLogic
- **Status:** Separate project — kept as its own app, never merged into GrillTimer
- **Integration:** GrillTimer will expose a data API that PitLogic can pull from — one-way only; PitLogic does not push into GrillTimer

---

## Decisions Already Made — Do Not Revisit

| Decision | Choice |
|---|---|
| Tech stack | React Native + Expo |
| iOS distribution | EAS Build → IPA → Sideloadly (Apple Dev account $99/yr — pending) |
| Android distribution | EAS Build → APK → sideload to Galaxy S26+ (free) |
| Platform priority | Android first if iOS cost is a blocker |
| Timer sounds | One global default sound — no per-timer sounds |
| Cook history | None |
| App Store | No |
| Staged timer advance | Tap required between stages — not auto-advance |
| Duration input | Drum scroll picker for HRS / MIN / SEC — preserved from prototype |
| Flip counter input | +/− stepper (not drum picker) |
| PitLogic integration | One-way only — GrillTimer exposes a data API for PitLogic to pull from; no reverse integration |

---

## Preferences & Working Style

- **Keep projects separate** — GrillTimer is its own folder/repo, never mixed into PitLogic
- **Silent mode override is non-negotiable** — it's the entire reason the app is being built; the Timer+ app fails at this
- **Prototype fidelity matters** — the drum scroll picker, large display mode, staged cook timers, and light/dark theme must be preserved exactly from `GrillTimer.jsx`
- **Android first** — get the APK working on the Galaxy S26+ before worrying about iOS signing costs
- **No over-engineering** — personal use app; skip analytics, crash reporting, telemetry, and anything App Store–oriented
- **Handoff docs work well** — when switching between Claude sessions, a well-structured handoff doc + prototype file is the proven pattern to use

---

## Session Startup Checklist

When starting a new Claude Code session on this repo:
1. Silently read all files in `memory-bank/` (listed above)
2. Confirm you're on branch `main`
3. For GrillTimer native build work: read `GrillTimer_Handoff.md` for full context before touching any code
