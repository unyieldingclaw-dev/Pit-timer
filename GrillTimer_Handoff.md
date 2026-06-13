# Grill Timer — Claude Code Handoff Document

## Project Overview

A personal grill timer app for iOS and Android. Built for Eric's iPhone 16 Pro Max (iOS 26) and wife's Samsung Galaxy S26+. No App Store distribution — personal use only. The UI/UX has been fully validated in a React prototype. This document captures every decision made so Claude Code can build the native app without losing context.

-----

## The Core Problem Being Solved

Timer+ app has obtrusive ads and timers that don't reliably show. The single most important feature is **alarms that override the phone's silent mode** — the same way "My Therapy" app does it. Everything else is secondary to this.

-----

## Tech Stack Decision

**React Native + Expo**

- One codebase for iOS and Android
- Eric has minor JavaScript/React experience (transfers directly)
- No Mac available — iOS build handled via Expo EAS Build ($99/yr Apple Developer account to be decided later)
- Android APK via EAS Build — free, installs directly on Samsung Galaxy S26+

-----

## Validated Feature Set

All features below were built and tested in the React prototype.

### Timer Types

1. **Simple Timer** — countdown with flip/repeat counter
- Named (e.g. "Burger", "NY Strip")
- Grill zone label (e.g. "Left", "Center", "Right")
- Drum scroll picker for HRS / MIN / SEC
- Flip counter with +/− stepper (e.g. "flip 2 times")
- Flip dot progress indicator
- Tap ring to play/pause; shows FLIP! when done
- Tap to start next flip
1. **Staged Cook Timer** — sequential phases, each with name + instruction
- Built-in presets: 3-2-1 Ribs, 2-2-1 Baby Backs, Pulled Pork
- Each stage has its own drum picker (HRS/MIN/SEC)
- Stage dot progress indicator
- Shows current stage name and instruction on card
- Shows total time remaining across all stages
- When stage ends: shows stage name, waits for tap → starts next stage automatically
- Final stage: shows ALL DONE 🎉
1. **Stopwatch** — counts up from 0:00
- Named and zone-labeled
- Ring fills on 60-second cycle for visual feedback
- Play/pause/reset

### UI Features

- **All / Active filter** with active count badge
- **Color picker** per timer (6 colors)
- **Save as preset** checkbox — saves to user presets list
- **Large Display mode** — tap any timer card (not ring) to expand full screen, readable from 10 feet away
- **Dark / Light mode** — full theme system, toggle in Settings

### Settings

- Prevent Auto-Lock (keep screen on while timers run)
- Reset Done Timers (Off / 1 min / 5 min / 10 min) — functional, auto-clears finished timers
- Default Sound (Beeps / Bell / Boxing Bell / Chime / Ping)
- Appearance toggle (Dark 🌑 / Light ☀️)

-----

## Native Features NOT in Prototype — Build These First

These are the hard problems. Priority order:

### 1. Silent Mode Override ← MOST CRITICAL

**iOS:** Use `expo-av` with `AVAudioSession` category set to `.playback`. This overrides the silent switch. Must be declared in `app.json` under `ios.infoPlist`:

```json
"UIBackgroundModes": ["audio"]
```

Play a short silent audio loop while timers are running to keep the audio session active, then fire the alarm sound through the same session.

**Android:** Use `NotificationChannel` with `IMPORTANCE_HIGH` and a full-screen intent. Set `android.useNextNotificationsApi` in `app.json`.

### 2. Background Timers

JavaScript stops when app is closed. Use:

- `expo-task-manager` — registers background tasks
- `expo-background-fetch` — keeps timer logic alive
- Store timer state in `AsyncStorage` so it survives app restarts
- On app reopen: calculate elapsed time from timestamps, not tick count

Pattern: On timer start, save `{ startTime: Date.now(), duration: X }` to AsyncStorage. On tick, calculate remaining as `duration - (Date.now() - startTime)`.

### 3. Lock Screen Countdown

Use `expo-notifications` with a scheduled notification that updates every minute showing remaining time. Not pixel-perfect but functional.

### 4. Home Screen Widget

- iOS: `react-native-widgetkit`
- Android: `react-native-widget-extension`
  Neither is plug-and-play — tackle this after silent mode and background timers are working.

### 5. Apple Watch

Nice to have for V2. Not blocking V1.

-----

## Deployment Plan

|Platform                  |Method                                    |Cost                    |Status          |
|--------------------------|------------------------------------------|------------------------|----------------|
|Android (wife's S26+)     |EAS Build → APK → sideload                |Free                    |Ready to build  |
|iPhone (Eric's 16 Pro Max)|EAS Build → IPA → Sideloadly on Windows PC|$99/yr Apple Dev account|Pending decision|

**EAS Build commands:**

```bash
npx eas build --platform android --profile preview
# produces .apk, transfer to phone, install
```

-----

## Project Structure (Target)

```
GrillTimer/
├── app.json
├── App.tsx
├── src/
│   ├── components/
│   │   ├── SimpleCard.tsx
│   │   ├── StagedCard.tsx
│   │   ├── StopwatchCard.tsx
│   │   ├── LargeDisplay.tsx
│   │   ├── DrumPicker.tsx
│   │   ├── TimePicker.tsx
│   │   └── Ring.tsx
│   ├── screens/
│   │   ├── HomeScreen.tsx
│   │   ├── AddTimerSheet.tsx
│   │   └── SettingsSheet.tsx
│   ├── hooks/
│   │   ├── useTimers.ts
│   │   └── useBackgroundTimer.ts
│   ├── utils/
│   │   ├── format.ts
│   │   └── storage.ts
│   ├── theme/
│   │   └── index.ts
│   └── constants/
│       ├── presets.ts
│       └── colors.ts
```

-----

## Opening Prompt for Claude Code

Paste this as your first message in the new Claude Code session:

```
Create a new Expo React Native project called GrillTimer for iOS and Android.

I have a fully validated React prototype of the UI. Convert it into a proper Expo 
project using the structure in the handoff document. Use TypeScript.

After scaffolding, implement these native features in this exact order:
1. Silent mode override (iOS AVAudioSession + Android NotificationChannel)
2. Background timers using expo-task-manager and AsyncStorage timestamps
3. Push notification alarms via expo-notifications
4. Lock screen countdown display

Here is the complete prototype code to use as the UI/logic blueprint:
// ─── (see GrillTimer.jsx in this repo for the full prototype source) ───────────
// Paste the full contents of GrillTimer.jsx here when using this prompt.

Key constraints:
- No Mac available, iOS build via Expo EAS Build
- Android APK via EAS Build free tier
- Personal use only, no App Store
- The drum scroll picker, large display mode, staged cook timers, 
  and light/dark theme must all be preserved exactly from the prototype
```

-----

## Prototype File

The validated prototype is `GrillTimer.jsx` — download it from the Chat session before starting Claude Code. It contains the complete working UI including:

- DrumPicker component (scroll wheel time input)
- All three timer types (Simple, Staged, Stopwatch)
- Light/Dark theme system
- Large display overlay
- Settings sheet
- Add timer sheet with presets

-----

## Decisions Already Made — Do Not Revisit

- No cook history / log
- No per-timer sounds (one global default sound)
- No App Store distribution
- No RFX/PitLogic integration
- Staged timers require tap between stages (not auto-advance)
- Flips use +/− stepper not drum picker
- Android first if iOS build cost is a blocker
