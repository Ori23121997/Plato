# Plato

**An offline-first gym tracker for iPhone, in Hebrew.**

Plato lets you build training programs (or start from 15 ready-made plans), run a workout with a rest timer, log reps × weight or time × distance, see personal records, and share a finished workout as a story image. It keeps working with no signal in the gym and syncs when the phone is back online.

It is a portfolio project. It runs in Expo Go and was prepared for the App Store, but **never published**.

| | |
|---|---|
| **App** | React Native 0.88 · Expo SDK 58 · Expo Router · TypeScript (strict) |
| **State** | Zustand stores persisted on the device with AsyncStorage |
| **Backend** | Supabase: Postgres with Row Level Security, Auth, Storage |
| **Quality** | 236 Jest tests · ESLint · GitHub Actions CI (typecheck, lint, tests) |
| **Cost** | $0: Expo Go for development, Supabase free plan |

---

## Screenshots

> Placeholders: the images are not in the repo yet. The list of shots is in [`docs/demo.md`](docs/demo.md).

| Workout | Live workout + rest timer | History | Share image |
|---|---|---|---|
| _screenshot_ | _screenshot_ | _screenshot_ | _screenshot_ |

## Features

- **Programs:** build programs from 131 built-in exercises (or your own), with targets per set: reps, weight, rest time.
- **Ready-made plans:** 15 plans, 5 per level (beginner, intermediate, advanced), with a level and goal filter. Adding one copies each day into an ordinary program you can edit.
- **Live workout:** check off sets, and a rest timer starts. It also schedules a local notification, so you hear it with the phone locked. The workout in progress survives the app being closed.
- **Cardio:** cardio exercises are logged as time + distance segments, with pace. Units: kg or lb, cm or in, km or mi. Data is always stored metric.
- **History and records:** past workouts with notes, volume and distance; a body-weight chart; personal records (heavier top set, more reps at the same weight, longer cardio segment).
- **Share a workout:** a 9:16 story image with your own photo or a built-in one, in three layouts. Your photo stays on the phone and is never uploaded.
- **Form videos:** each strength exercise links to a 2–4 minute YouTube tutorial that plays inside the app.
- **Exercise search:** tolerant of Hebrew spelling, word order, small typos, and gym nicknames.
- **Account:** email sign-up with onboarding, password reset, change email or password, CSV export of your data, in-app feedback, and full account deletion.

## Architecture

The phone is the source of truth. Every screen reads from a local store, every change is saved on the device first, and a queue (the *outbox*) sends it to Supabase when there is a connection.

```mermaid
flowchart LR
  subgraph Phone["iPhone (Expo Go)"]
    UI["Screens<br/>(Expo Router)"]
    DS["data store<br/>(Zustand)"]
    AW["live workout store<br/>+ rest timer"]
    OB["outbox<br/>(queued changes)"]
    AS[("AsyncStorage")]
    NT["local notification"]
    UI --> DS
    UI --> AW
    DS -- "step 1: change applied locally" --> OB
    DS <--> AS
    AW <--> AS
    AW --> NT
  end

  subgraph Supabase
    API["REST API<br/>(PostgREST)"]
    PG[("Postgres<br/>+ Row Level Security")]
    AUTH["Auth"]
    ST["Storage<br/>(profile photos)"]
    API --> PG
  end

  OB -- "step 2: flush (upsert / update / delete)" --> API
  API -- "step 3: pull (changed rows only)" --> DS
  UI <--> AUTH
  UI --> ST
```

**When does it sync?** After every change, when the network comes back (NetInfo), when the app returns to the foreground, and after sign-in. One sync = flush the outbox, then pull, and the pull only runs when the outbox is empty, so server data never overwrites a change that hasn't been sent yet.

### Sync, step by step

1. **A change** (for example finishing a workout) updates the local store at once, and adds one or more operations to the outbox. Every operation names the item it belongs to (`workout:<id>`).
2. **Flush** (`src/lib/sync/outbox.ts`) sends the operations in order.
   - **Temporary failures** keep the operation for the next sync: no network, an expired session, timeouts, rate limits, server errors, or a column that doesn't exist yet because a migration hasn't been run.
   - **Permanent failures** (the server rejects the data) are not dropped. They move to a *failed* list and hold back later changes to the same item, so the item's changes stay in order. A banner offers *retry* or *discard*.
3. **Pull** (`src/lib/sync/pull.ts`).
   - Every list is read page by page, past Supabase's 1000-row limit.
   - Workouts are pulled incrementally: only rows whose `updated_at` is newer than a saved cursor, plus the list of ids, to notice workouts deleted on another device.
   - A full re-read runs once a day, and immediately if a server workout is missing on the phone.
   - Items with a rejected change keep their local version.

IDs are UUIDs generated on the phone, so sending the same operation twice is harmless: it is an upsert of the same row.

## Data model

All user tables have Row Level Security: a user can only read and write rows they own (`auth.uid()`). Global exercises are readable by everyone, custom ones only by their owner.

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : has
  AUTH_USERS ||--o{ BODY_MEASUREMENTS : logs
  AUTH_USERS ||--o{ PROGRAMS : owns
  AUTH_USERS ||--o{ WORKOUTS : logs
  AUTH_USERS ||--o{ EXERCISES : "owns custom"
  AUTH_USERS ||--o{ FEEDBACK : sends
  PROGRAMS ||--o{ PROGRAM_EXERCISES : contains
  PROGRAM_EXERCISES ||--o{ PROGRAM_SETS : "per-set targets"
  EXERCISES ||--o{ PROGRAM_EXERCISES : "used in"
  WORKOUTS ||--o{ WORKOUT_SETS : contains
  EXERCISES |o--o{ WORKOUT_SETS : "logged as"
  PROGRAMS |o--o{ WORKOUTS : "started from"

  PROFILES {
    uuid id PK "= auth user id"
    text username "unique"
    text level
    text goal
    numeric height_cm
  }
  EXERCISES {
    uuid id PK
    text name_he
    text muscle_group
    text default_youtube_url
    bool is_custom
    uuid owner_id
  }
  PROGRAMS {
    uuid id PK
    uuid user_id
    text nickname
    timestamptz updated_at
  }
  PROGRAM_EXERCISES {
    uuid id PK
    uuid program_id
    uuid exercise_id
    int sets
    int reps_min
    int reps_max
    int rest_seconds
    int duration_sec
    numeric distance_m
  }
  PROGRAM_SETS {
    uuid id PK
    uuid program_exercise_id
    int set_index
    numeric weight_kg
  }
  WORKOUTS {
    uuid id PK "made on the phone"
    uuid program_id
    text program_name_snapshot
    timestamptz started_at
    int duration_sec
    timestamptz updated_at
  }
  WORKOUT_SETS {
    uuid id PK "made on the phone"
    uuid workout_id
    uuid exercise_id
    text exercise_name_snapshot
    int reps
    numeric weight_kg
    int duration_sec
    numeric distance_m
    bool completed
  }
  BODY_MEASUREMENTS {
    uuid id PK
    uuid user_id
    numeric weight_kg
    numeric height_cm
    timestamptz measured_at
  }
  FEEDBACK {
    uuid id PK
    uuid user_id
    text kind
    text message
  }
```

Not shown: `plan_templates` (the 15 ready-made plans, read-only, days stored as JSON) and `app_config` (one row, a minimum app version, unused).

Database-side logic (`supabase/migrations/`):
- **Triggers:**
  - `handle_new_user` creates the profile from the sign-up data.
  - Changing a set bumps its workout's `updated_at`, which is what the incremental pull relies on.
  - Feedback is limited to 20 messages per user per day.
- **Functions:**
  - `username_available` checks a username before sign-up.
  - `delete_my_account` is a security-definer function that deletes the caller's own login; user tables reference it (directly or through their parent) with `on delete cascade`, so all their data goes with it (the app deletes their profile photos first).
- **Storage:** profile photos are saved in each user's own folder; a user can write only to their own folder.

## Design decisions and trade-offs

| Decision | Why | Cost |
|---|---|---|
| **Expo Go only, no custom native code** | $0 to build and test on a real iPhone from Windows, no Mac or paid account | No faster storage like MMKV; only modules Expo Go includes |
| **Local store as the source of truth + outbox** (instead of fetching from the server on each screen) | Works in a gym with no signal; every screen is instant | I wrote and maintain the sync and conflict rules myself |
| **UUIDs created on the phone** | An item exists before the server knows about it, and retries can't create duplicates | IDs come from the client; RLS still checks ownership on every write |
| **Last save wins, per workout** | Simple and predictable: the server copy of a workout replaces the local one when pulled | If two phones edit the same workout before syncing, one edit is lost; there is no field-level merge |
| **Incremental pull + daily full pull** | History grows forever; re-reading only changed workouts keeps syncs small | More moving parts: a cursor, a safety margin, an id list, a fallback |
| **Rejected changes are kept, not dropped** | No silent data loss | The user sometimes has to choose retry or discard |
| **Supabase with RLS, no API server** | No backend to host or pay for; security rules live next to the data | Authorization logic is in SQL policies; the client talks to the database API directly |
| **Name snapshots in history** (`program_name_snapshot`, `exercise_name_snapshot`) | Old workouts stay readable after a program or exercise is renamed or deleted | Some data is duplicated |
| **Rest timer as an absolute end time + a local notification** | Correct after the phone sleeps or the app is closed | The notification and the on-screen timer have to be kept in step (cancelled and rescheduled together) |
| **Ready-made plans written once in a script** | One source generates both the copy shipped in the app and the SQL; the app works even if the table is empty | A regeneration step (`npm run plans`) after every edit |
| **Hebrew only, forced right-to-left** | The target users are Hebrew speakers; an English mode broke RTL in Expo Go and was reverted | No English UI |

## Testing

236 Jest tests in 22 files (`npm test`), run on every push and pull request by [GitHub Actions](.github/workflows/ci.yml). Supabase is replaced by a fake, so the tests need no network and no secrets.

- **Sync** (`src/lib/sync/__tests__/`, `src/stores/__tests__/data.test.ts`):
  - outbox order, retries, rejected changes;
  - paging past 1000 rows, the incremental cursor, deletions on another device;
  - a change made during a pull, a change made during a sync, switching users mid-sync;
  - what survives closing and reopening the app.
- **Rest timer:**
  - store logic (`activeWorkout.test.ts`): notifications cancelled and rescheduled, extra time;
  - the countdown screen (`RestTimer.test.tsx`): counts by the clock, correct after sleep or a restart, closes itself once.
- **User journeys** (`userJourneys.test.ts`): add every ready-made plan, log workouts from it offline, check the queue and the records.
- **Content checks:** the ready-made plans, the drawn plan covers and the exercise videos are checked (for example, a test fails if a strength exercise has no form video).

There are no end-to-end tests on a device; UI changes were checked by hand in Expo Go.

## Running it locally

You need Node.js (LTS), a free Supabase project and an iPhone with Expo Go.

1. **Clone and install:**
   ```
   git clone <this repo>
   cd plato
   npm ci
   ```
2. **Database:** in the Supabase SQL editor, run every file in `supabase/migrations/` in order (`0001` … `0012`), then `supabase/seed.sql` (exercises and form videos).
3. **Environment:** copy `.env.example` to `.env` and fill in your project URL and the publishable (anon) key from Supabase → Project Settings → API. Never put the `service_role` key in the app.
4. **Auth redirect URLs:** in Supabase → Authentication → URL Configuration, add `plato://**`, and while testing in Expo Go also `exp://**`.
5. **Run:** `npm start`, then scan the QR code with the iPhone camera to open the app in Expo Go.

Checks: `npm run typecheck`, `npm run lint`, `npm test`.

Password reset emails link to a small page hosted on a separate site (`RESET_BRIDGE_URL` in `src/features/auth/api.ts`) that hands the code to the app. On your own Supabase project, host `docs/reset.html` yourself, point that constant at it, and add its URL to the redirect URLs.

## Project structure

```
app/                 screens (Expo Router): tabs, live workout, finish, share, settings, auth, onboarding
src/stores/          data.ts (offline store + outbox), activeWorkout.ts (live workout + rest timer), settings
src/lib/sync/        outbox flush and incremental pull
src/lib/             records, stats, units, exercise search, CSV export, notifications
src/components/      UI kit, rest timer, share card, plan covers, logo
src/strings/he.ts    all UI text (Hebrew)
supabase/            migrations 0001–0012 (schema, RLS, triggers, functions), seed, usage queries
scripts/             plan generator, app-icon renderer
docs/                privacy and terms pages, privacy-law notes, demo script; App Store material (not used)
```

## Limitations

- **Not published.** It runs in Expo Go only. The App Store material (`docs/LAUNCH.md`, `docs/app-store-listing.md`) was prepared but never used.
- **iPhone only.** Android was never tested, and the web build is not supported.
- **Hebrew only**, with a forced right-to-left layout.
- **Sign-in:** email and password works. Sign in with Apple is written but switched off (it needs a paid Apple Developer account). Google sign-in is written but does not work (the cause has not been investigated), so its button is hidden (`EXPO_PUBLIC_ENABLE_GOOGLE=false`).
- **Conflicts:** last save wins per workout and per program; two phones editing the same item offline will lose one of the edits.
- **Password reset** works only on the phone that asked for it (PKCE), and depends on the hosted reset page.
- **Security testing:** RLS policies were reviewed in the migration files and probed from outside without signing in (no private rows readable, writes refused). Isolation between two signed-in users was not tested against the live database.
- **Supabase free plan** pauses a project after 7 days without activity; a scheduled GitHub Action pings it twice a week.

## How it was built

I built Plato with AI assistance: most of the code was written by Claude Code (Anthropic's coding agent) working from my instructions. I decided what the app does and how it looks, wrote the project rules the agent follows ([`CLAUDE.md`](CLAUDE.md)), reviewed the changes, tested each one on my iPhone, and set up and ran the Supabase project. I can walk through any part of the code and explain why it works the way it does.
