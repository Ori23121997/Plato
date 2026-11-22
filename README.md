# Plato

A Hebrew (RTL) gym-tracking app for iPhone. Build training programs, run workouts with rest timers, and keep a history with notes.

Stack: Expo SDK 58 (React Native + TypeScript, Expo Router) · Supabase (auth, Postgres, storage) · Zustand (offline-first local store).

**Cost: $0 while developing.** The only paid item is the Apple Developer Program ($99/yr), and you only need it when you publish.

---

## 1. One-time setup (free)

### Supabase
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste and run `supabase/migrations/0001_init.sql`, then `supabase/seed.sql` (about 65 exercises).
3. In **Project Settings → API**, copy the Project URL and the `anon` public key into `.env`:
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   ```
   (`.env.example` shows the format. `.env` is git-ignored.)
4. In **Authentication → URL Configuration → Redirect URLs**, add `raccoonreps://**` and `exp://**`. These are needed for Google sign-in, email confirmation and password reset.
5. Optional, for Google sign-in: in **Google Cloud Console**, create an OAuth "Web application" client with the redirect URI `https://<project>.supabase.co/auth/v1/callback`. Then enable **Authentication → Providers → Google** in Supabase and paste in the client ID and secret.

> The free Supabase project pauses after 7 days without activity. Open the dashboard and click "Restore".

### Run it on your iPhone (no Mac, no paid account)
1. Install **Expo Go** from the App Store on your iPhone.
2. On the PC, run:
   ```
   npm install
   npm start
   ```
3. Scan the QR code with the iPhone camera. The phone and PC need to be on the same Wi-Fi; if they can't be, use `npx expo start --tunnel`.

The first launch switches the app to RTL and reloads it once.

## 2. Commands
| | |
|---|---|
| `npm start` | dev server (Expo Go) |
| `npm test` | unit tests (Jest) |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npx expo-doctor` | dependency / config check |

## 3. Publishing (the only paid step)
1. Join the Apple Developer Program ($99/yr).
2. Sign in with Apple: enable the Apple provider in Supabase (Client ID = `com.raccoonreps.app`). Add `"usesAppleSignIn": true` under `ios` in `app.json`, and set `EXPO_PUBLIC_ENABLE_APPLE=true`. Apple requires this button whenever Google sign-in is offered.
3. Replace the placeholder icon and splash in `assets/images/` with the Plato artwork (1024×1024 icon; `npm run icons` renders it from the logo).
4. Publish a privacy policy page (free, e.g. GitHub Pages) and fill in the App Store privacy labels.
5. Run `npx eas-cli@latest build --platform ios --profile production`, then `npx eas-cli@latest submit --platform ios`. The free EAS tier is enough.
6. Test with TestFlight, then submit for review.

## 4. How it's built
- `app/`: screens (Expo Router). The tabs are `profile`, `programs`, `workout` and `history`. `session.tsx` is the live workout, and `finish.tsx` is the summary and note.
- `src/stores/data.ts`: the **device is the source of truth**. Every change updates the local store right away and is queued in an **outbox**. `sync()` pushes the queue to Supabase when online, then pulls fresh data. IDs are generated on the device, so retries are safe.
- `src/stores/activeWorkout.ts`: the running workout, persisted, so killing the app never loses it. It also handles the rest timer and its local notification.
- `src/lib/sync/outbox.ts`: replays queued writes. It stops on a network error and drops writes the server permanently rejects.
- `src/strings/he.ts`: all UI text. `src/theme`: kg plate color palette.
- `supabase/`: schema, Row Level Security (each user sees only their own rows), sign-up trigger, account-deletion RPC, exercise seed.

YouTube guides: every seeded exercise links to a curated 2-4 minute form video (`supabase/seed.sql`; for an existing database, run `supabase/migrations/0003_exercise_videos.sql`). A direct video link (youtu.be/… or watch?v=…) plays inside the app; you can paste your own per exercise in the program editor.
