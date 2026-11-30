# Plato

**An offline-first gym tracker for iPhone, built for Hebrew speakers.**

Plato lets you build training programs (or start from 15 ready-made plans), run a workout with rest timers, log reps × weight or time × distance, track personal records, and share a finished workout as an image to Instagram or WhatsApp. The whole app is in Hebrew with a forced right-to-left layout, and it keeps working with no signal in the gym, syncing when the phone is back online.

A personal project, designed and built end to end: product, UI, mobile app, database, privacy compliance and launch preparation.

| | |
|---|---|
| **App** | React Native 0.88 · Expo SDK 58 · Expo Router · TypeScript |
| **State** | Zustand, persisted on the device (the device is the source of truth) |
| **Backend** | Supabase: Postgres with Row Level Security, Auth (email, Google, Apple), Storage |
| **Quality** | 131 Jest tests · ESLint · strict TypeScript · `expo-doctor` |
| **Cost** | $0 to develop and run; the only paid item is the Apple Developer account at launch |

---

## Features

- **Programs and workouts:** build programs from 130 exercises, or add your own. Set targets per set, and use rest timers that still fire as notifications while the phone is locked. The live workout survives the app being killed.
- **Ready-made plans:** 15 classic plans (5 for each level) with drawn covers and a level and goal filter. Adding one copies each day into your own editable programs.
- **Cardio:** running, rowing and other cardio are logged as time + distance segments, with pace worked out automatically. Units are kg or lb, cm or in, km or mi.
- **History and records:** workouts with notes, volume, a body-weight chart, and personal records (heavier top set, more reps at the same weight, longer distance).
- **Share a workout:** a story (9:16) or square image in the style of Strava's overlays: white text on your own photo (or a built-in gym photo) with the logo. Three styles: stats in the center, a side column, or the workout's route through the muscle groups (chest → legs → arms). Share it or save it to Photos.
- **Form videos:** each strength exercise links to a chosen 2–4 minute YouTube tutorial that plays in Youtube app.
- **Smart exercise search:** finds Hebrew whatever the spelling or word order, with small typos and gym nicknames (e.g. בנץ' → bench press).
- **Account and privacy:** sign-up flow, password reset through a small web page that opens the app (PKCE), CSV export, in-app feedback, and full account deletion. Privacy text written for Israeli privacy law, with an unticked consent box.

## Engineering highlights

- **Offline-first sync** (`src/stores/data.ts`, `src/lib/sync/`)
  - Every change updates the local store first and is queued in an **outbox**.
  - IDs are created on the device, so a retry never makes a duplicate.
  - Network, auth, rate-limit and "migration not run yet" errors keep the change for later; only permanent data errors drop it.
  - Pulls are **incremental**: only workouts changed since the last server timestamp, plus the id list to catch deletions on another device. Every list is paged past Supabase's 1000-row limit, and a full re-check runs once a day.
- **Security in the database** (`supabase/migrations/`): Row Level Security on every table, so each user can only read and write their own rows. A security-definer RPC handles account deletion. A trigger creates the profile at sign-up. Feedback is limited to 20 messages a day per user.
- **Right-to-left done properly** (`src/components/ui.tsx`)
  - The layout is forced to RTL on every screen.
  - Text inputs are aligned by hand, because iOS doesn't flip them.
  - A fixed-size LTR wrapper keeps the native switch from being drawn off-screen.
  - Every screen is checked against the smallest iPhone width (375pt).
- **Graphics drawn in code:** the logo and plan covers are SVG strings built in TypeScript. Tests parse each one, because a single malformed attribute renders nothing.
- **One source for content:** the 15 plans are written once (`scripts/generate-plans.js`). The generator writes both the copy shipped in the app and the SQL migration, and a test fails if the two ever differ.
- **Tests that act like users** (`src/stores/__tests__/userJourneys.test.ts`): every plan is added, two workouts are logged from it, and the outbox and personal records are checked, all offline.

## Project structure

```
app/                 Screens (Expo Router): tabs, live workout, finish, share, settings, auth
src/stores/          data.ts (offline store + outbox), activeWorkout.ts (live workout + rest timer)
src/lib/sync/        outbox replay and incremental pull
src/lib/             records, stats, units, exercise search, CSV export
src/components/      UI kit, share card, plan covers, logo
src/strings/he.ts    every piece of UI text (Hebrew)
supabase/            schema + RLS migrations (0001–0011), exercise seed, usage queries
scripts/             plan generator, app-icon renderer
docs/                launch checklist, privacy compliance notes, public privacy/terms/support pages
```

## Running it locally

1. **Supabase (free):** create a project, then run `supabase/migrations/*.sql` in order in the SQL editor, then `supabase/seed.sql`.
2. **Environment:** copy `.env.example` to `.env` and fill in the project URL and anon key.
3. **Auth redirects:** in Supabase, add `plato://**` and `exp://**` to the auth redirect URLs.
4. **Start the app:**
   ```
   npm install
   npm start
   ```
   Scan the QR code with **Expo Go** on an iPhone. No Mac or paid account is needed.

| Command | |
|---|---|
| `npm start` | dev server (Expo Go) |
| `npm test` | Jest tests |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm run plans` | regenerate the ready-made plans (app copy + SQL) |
| `npm run icons` | render the app icons from the logo |

The steps for publishing to the App Store (Apple Developer account, Sign in with Apple, EAS build, TestFlight) are in [`docs/LAUNCH.md`](docs/LAUNCH.md).
