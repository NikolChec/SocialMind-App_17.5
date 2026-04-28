# SOCIALMIND-CHILD_APP

Child-facing companion app for the SocialMind VR program. Mobile-first web app (will later be wrapped as a native iOS/Android app).

## What it is

A friendly app for the child (grades 7–12) that:
- **Recap** — shows what they did in VR and their "good parts."
- **Missions** — daily real-life missions derived from VR scenarios (e.g. "say hi to one new person today").
- **Helper** — AI chat the child can ask social questions ("how do I start a conversation?").

The app is part of the larger SocialMind ecosystem (VR app + middleware server + clinician dashboard + this child app). The clinician dashboard will eventually see what the child does here.

## Status

**Live, fully wired** to the SocialMind backend:
- Child login (JWT) — uses the `children` table credentials.
- Recap pulls real VR session data and computes "good parts" from per-session metrics.
- Missions are auto-generated from the child's recent VR scenarios. Completing one logs an event the psychologist can see in the dashboard.
- Helper chat hits the same Ollama instance the dashboard's AI assistant uses, with a kid-friendly system prompt that responds in the child's chosen language.
- Language switcher (EN / HE / RU) with RTL support and persisted server-side per child.
- Every action (login, mission completion, helper chat) is recorded in `child_app_events` and surfaced to the psychologist in the new "Companion app activity" panel on the child detail page.

## Stack

- React 18 + Vite + TypeScript
- Tailwind (kid-friendly rounded theme, mobile-first)
- React Router
- Shares `@socialmind/shared` types with the dashboard backend

## Run

From the **repo root**:

```bash
npm install                     # installs all workspaces

# child app only
npm run dev:child               # → http://localhost:5174

# everything together (backend + clinician + child)
npm run dev:all
```

Backend is expected on port 4000 (proxied via `/api`). The dashboard frontend is on 5173, this app is on 5174.

For the Helper AI to respond, **Ollama must be running**:
```bash
ollama pull aya-expanse:8b   # multilingual (EN/HE/RU) — recommended
ollama serve
```

**Why aya-expanse:8b?** Cohere's Aya is purpose-built for multilingual chat across 23 languages and stays in the target language without drifting into English. Llama 3.2 / 3.1 are English-first and tend to mix English words into Russian/Hebrew replies. On a MacBook M-series with 16GB+ RAM, aya-expanse:8b runs comfortably (~5GB). For best quality at 24GB+ RAM, try `aya-expanse:32b`.

## Demo accounts

After running `npm run seed`, child app accounts are created (password for all: **`child123`**):

| Username | Child |
|---|---|
| `dana` | Dana Friedman |
| `eitan` | Eitan Mizrahi |
| `noa` | Noa Ashkenazi |
| `yoav` | Yoav Azulay |
| `maya` | Maya Mizrahi |
| `ari` | Ari Bar |
| `shira` | Shira Golan |
| `omer` | Omer Friedman |
| `lior` | Lior Ashkenazi |

To see the **psychologist side** of these children's companion-app activity, log into the dashboard at `http://localhost:5173` as `Psychologist@gmail.com` / `password123` and open Dana, Yoav, or Maya — the new "Companion app activity" panel shows their missions, helper chats, and login history.

## Folder layout

```
SOCIALMIND-CHILD_APP/
├── src/
│   ├── components/   # Layout (bottom nav + header)
│   ├── pages/        # RecapPage, MissionsPage, HelperPage
│   ├── data/         # mock.ts — sample child + VR highlights + missions
│   ├── App.tsx       # routes
│   ├── main.tsx
│   └── index.css     # Tailwind + component classes (.card, .btn, .pill)
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.ts
└── tsconfig.json
```

## Next steps (still TODO)

- **Mobile wrapper** — Expo or Capacitor when ready to ship to iOS/Android.
- **Push notifications** — daily mission reminders.
- **Streaming helper replies** — currently waits for the full Ollama response.
- **Child onboarding flow** — first-launch tour.
- **Realtime sync** — psychologist sees mission completions live (currently they re-fetch on page load).
