# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this app is

A **standalone student app** that helps kids practice social skills. The original product was a companion to a VR program, but the app has been rewritten to be self-contained: the student signs up, answers a short questionnaire, gets an initial profile, practices a social scenario with an AI character, gets feedback, and tracks progress — all on-device, no backend required.

The five primary screens (under `Layout`'s bottom nav):

- `HomePage` (`/`) — greeting, progress stats, current focus, recommended practice CTA, recent practices.
- `PracticePage` (`/practice`) — chat-based roleplay with "Noa", with both text input and Web Speech API speech-to-text. Noa speaks her replies via SpeechSynthesis; every reply has a Play-again button.
- `PracticeFeedbackPage` (`/practice/feedback`) — four feedback cards generated from the conversation, records the practice in localStorage.
- `HelperPage` (`/helper`) — general AI helper for "how do I…" social questions. Streamed chat.
- `ProgressPage` (`/progress`) — stats, five daily missions (check states reset at midnight), achievements.

Pre-app onboarding (no bottom nav): `/login` → `/onboarding` → `/profile-summary` → `/guide` → `/`.

## Backend dependency

**The app runs fully offline.** The only network call is `/api/child/helper/chat/stream` (SSE), used by both `PracticePage` (Noa replies) and `HelperPage` (general chat). Both call sites wrap that endpoint in a try-catch and fall back to canned keyword-routed responses (`src/lib/practiceAi.ts` / `src/lib/helperAi.ts`) — so when the backend isn't running, the app still demos end-to-end.

Auth, profile, questionnaire answers, practice history, daily mission states are all `localStorage`.

## Common commands

```bash
npm run dev               # Vite dev server on :5174, proxies /api → :4000
npm run build             # tsc -b && vite build → dist/
npm run preview           # serve the built dist/

# Desktop (Electron)
npm run electron:dev      # ELECTRON_DEV=1; loads http://localhost:5174
npm run electron:build    # builds with VITE_API_BASE=http://localhost:4000, then packages a .dmg

# Mobile (Capacitor) — these scripts build the web bundle with the right API base baked in, then `cap sync`
npm run ios:build         # ./scripts/build-ios.sh
npm run android:build     # ./scripts/build-android.sh
npm run ios:open          # opens Xcode
npm run android:open      # opens Android Studio
```

There is no test runner and no linter wired up — `tsc -b` (via `npm run build`) is the only static check.

### Pointing a build at a different backend

The two mobile build scripts pick `API_BASE` in this priority order:
1. `BACKEND_URL=https://api.social-mind.org bash scripts/build-android.sh` (production)
2. `BACKEND_IP=192.168.x.y bash scripts/build-android.sh` (LAN dev, uses port 4000)
3. Auto-detect Mac LAN IP via `ipconfig getifaddr en0/en1` (default for local testing on a phone)

`scripts/build-android.sh` additionally exports `JAVA_HOME` from the Android Studio JBR and `ANDROID_HOME` from `~/Library/Android/sdk` if not already set, so the script works on a fresh Mac.

## Architecture

### Multi-target build, one source

The same `src/` ships to four targets, and the backend URL resolution differs per target. The logic lives in `src/lib/api.ts`:

```
API_BASE = VITE_API_BASE (build-time) ?? (httpServed ? '' : 'http://localhost:4000')
```

- **Web (`npm run dev` / production web)**: served over http(s), so `API_BASE=''` and `/api/*` is either proxied by Vite (dev) or served by the same origin (prod).
- **Electron production**: loaded from `file://`, so the proxy doesn't exist — `electron:build` bakes `VITE_API_BASE=http://localhost:4000` into the bundle.
- **Capacitor iOS/Android**: loaded from `capacitor://` / `https://localhost` — also no proxy. The build scripts bake an absolute `VITE_API_BASE` (LAN IP or prod URL).

`src/main.tsx` mirrors this split for routing: `HashRouter` when `protocol === 'file:'` (Electron prod), `BrowserRouter` otherwise. Don't switch one without thinking about the other.

### Shared types

`@socialmind/shared` (in `./shared/`) is mostly **vestigial now** — it was the type contract with the original backend. The current rewrite only imports `HelperMessage` shape internally, so most of `shared/src/index.ts` is unused. `package.json` declares the dep as `"file:./shared"` (was `"*"`, which 404s against npmjs.org). Both `vite.config.ts` and `tsconfig.json` also alias `@socialmind/shared` → `../shared/src/index.ts` for build/type-check; that alias points one directory up because the repo originally sat as a sibling of `shared/` in a parent monorepo.

### Data layer (`src/lib/studentStore.ts`)

Everything is in localStorage under the `socialmind.student.*` namespace:

- `socialmind.student.profiles` → `Record<email, StudentProfile>` (all known accounts)
- `socialmind.student.current` → email of the active session
- `socialmind.student.daily.<YYYY-MM-DD>` → `Record<missionId, boolean>` for the day's mission checkboxes (auto-resets at midnight by key)
- `socialmind.student.helper.<studentId>` → message history for the AI Help chat

`StudentProfile` carries identity (`name`, `age`, `grade`, `email`, optional `classCode`), onboarding gates (`questionnaireCompleted`, `guideSeen`, `firstLoginCompleted`), questionnaire-derived fields (`focusAreas`, `mainChallenge`, `currentFeelings`, `confidenceLevel`, `preferredDifficulty`, `weeklyGoal`), and progress (`completedPractices`, `streakDays`, `lastPracticeDate`, `practiceHistory`).

`recordPractice(item)` is the entry point after a practice ends — it appends to `practiceHistory`, increments `completedPractices`, and rolls the streak forward (today vs. `lastPracticeDate`: same day = no change; +1 day = streak+1; otherwise reset to 1).

**Demo-grade only**: passwords are stored in plaintext in localStorage. Not acceptable for production.

### Auth (`src/lib/auth.tsx`)

`AuthProvider` wraps the app and exposes `useAuth()` returning `{ student, loading, login, signUp, updateProfile, refresh, logout }`. The `Gate` wrapper in `App.tsx` handles routing: not signed in → `/login`; signed in but no questionnaire → `/onboarding`; questionnaire done but no guide → `/guide`.

### AI modules

`practiceAi.ts` and `helperAi.ts` follow the same pattern: an `apiMessages` array with a leading user "briefing" + an assistant opener is sent to `/api/child/helper/chat/stream`, and on any error or empty response, a keyword router synthesizes a canned reply. Both return the assembled string so the caller can drive the typewriter + TTS even on the canned path.

### Speech (`src/lib/speech.ts`)

Wraps the Web Speech APIs:
- `useSpeech({ lang, onTranscript })` hook owns one `SpeechRecognition` instance for the component lifetime (continuous=false + interimResults=true → auto-stops on silence, fires partial transcripts as the user speaks). Cleans up on unmount.
- `speak(text, lang)` calls `cancel()` first so utterances never queue.
- `toBcp47('en'|'he'|'ru')` → `en-US` / `he-IL` / `ru-RU` (used for both STT and TTS).
- Minimal inline TypeScript declarations for the prefixed `webkitSpeechRecognition` (not in `lib.dom`).

### i18n + RTL

Three languages: `en`, `he`, `ru`. Hebrew is RTL. `src/i18n/index.ts` applies `dir="rtl"` to `<html>` on language change. Detection order: `localStorage` (key `socialmind.child.lang`) → `navigator`.

**Most new screens use hardcoded English** — only `Layout`, `HelperPage`, `LanguageSwitcher`, and `SettingsSheet` go through `t()`. `he.json` and `ru.json` still contain stale keys (recap/missions/auth/scenarios) from the old VR-companion app — harmless but worth trimming if Hebrew/Russian copy ever gets a real refresh.

### Theming

`src/lib/preferences.ts` owns text size (`sm`/`md`/`lg`) and theme (`light`/`dark`/`system`). Both are applied to `<html>` **before** React mounts (see `src/main.tsx`) to avoid first-paint flash. `system` theme installs a `prefers-color-scheme` listener that re-applies on OS change.
