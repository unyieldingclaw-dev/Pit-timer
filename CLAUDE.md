# Personal Memory Bank — Eric Nolan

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
- **Repo:** `unyieldingclaw-dev/Pit-timer`, branch `claude/grilltimer-prototype-handoff-3iy29v`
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
- **CLAUDE.md is the memory** — update it at the end of any session that produces decisions, completions, or new context worth preserving

---

## Session Startup Checklist

When starting a new Claude Code session on this repo:
1. Read `CLAUDE.md` first (this file)
2. Check which branch you're on — default dev branch is `claude/grilltimer-prototype-handoff-3iy29v`
3. For GrillTimer native build work: read `GrillTimer_Handoff.md` for full context before touching any code
