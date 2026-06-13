# Personal Memory Bank — Eric Nolan

## About Me

- **Name:** Eric Nolan — `kcnolanjunk@gmail.com`
- **Devices:** iPhone 16 Pro Max (iOS 26) · Wife's Samsung Galaxy S26+
- **No Mac** — iOS builds happen via Expo EAS Build on Windows, not local Xcode
- **Experience:** Minor JavaScript / React — transfers well to React Native; not a seasoned developer
- **File storage:** Google Drive (connected via MCP in Claude Code sessions)
- **Deployment preference:** Personal use only — no App Store, no public distribution

---

## Active Projects

### GrillTimer (React Native + Expo)
- **Status:** Prototype validated ✅ — ready to scaffold native app
- **Prototype files:** `GrillTimer.jsx` + `GrillTimer_Handoff.md` in this repo
- **Repo:** `unyieldingclaw-dev/Pit-timer`, branch `claude/grilltimer-prototype-handoff-3iy29v`
- **Next step:** New Claude Code session → fresh `GrillTimer/` folder → paste opening prompt from bottom of `GrillTimer_Handoff.md` with `GrillTimer.jsx` contents inserted
- **Priority build order:**
  1. Silent mode override (iOS AVAudioSession / Android NotificationChannel) ← MOST CRITICAL
  2. Background timers (expo-task-manager + AsyncStorage timestamps)
  3. Push notification alarms (expo-notifications)
  4. Lock screen countdown
  5. Home screen widget (after V1 is solid)
  6. Apple Watch (V2)

### PitLogic
- **Status:** Separate project — kept completely isolated from GrillTimer
- **Integration:** No RFX/PitLogic integration in GrillTimer — do not revisit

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
| Flip input | +/− stepper, not drum picker |
| PitLogic integration | None |

---

## Preferences & Working Style

- **Keep projects separate** — GrillTimer is its own folder/repo, never mixed into PitLogic
- **Silent mode override is non-negotiable** — it's the entire reason the app is being built; the Timer+ app fails at this
- **Prototype fidelity matters** — the drum scroll picker, large display mode, staged cook timers, and light/dark theme must be preserved exactly from `GrillTimer.jsx`
- **Android first** — get the APK working on the Galaxy S26+ before worrying about iOS signing costs
- **No over-engineering** — personal use app; skip analytics, crash reporting, telemetry, and anything App Store–oriented
- **Handoff docs work well** — when switching between Claude sessions, a well-structured handoff doc + prototype file is the proven pattern to use
