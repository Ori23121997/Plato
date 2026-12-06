# Launch checklist (iPhone only)

> **Status: prepared for the App Store, not published.** Plato is a portfolio project and was never submitted. This file is kept to show what releasing it would take; nothing here has been done unless the step says so.

Steps you do yourself, in order, in dashboards the code can't reach. Code-side work is already in the repo.
Only step 5 costs money.

## Now (free, before more testing)

### 1. Run the new database files
Supabase → SQL Editor → paste each file → Run, in order:
- `supabase/migrations/0004_incremental_sync.sql`: run it **before** using the new app version. Without it, an edit to a set's note doesn't reach your other devices until the daily full sync.
- `supabase/migrations/0005_app_config.sql`: the "please update" switch (does nothing until you set `min_ios_version`), and it stops anyone from listing other users' profile photos.
- `supabase/migrations/0006_feedback.sql`: the in-app feedback box. Read the messages in Supabase → Table Editor → feedback.
- `supabase/migrations/0007_more_exercises.sql`: about 65 more exercises in the list. Safe to run again.
- `supabase/migrations/0008_cardio.sql`: time and distance columns for cardio (running, rowing...). Run it before releasing the cardio version, or cardio workouts fail to sync. Safe to run again.
- `supabase/migrations/0009_more_exercise_videos.sql`: form videos for the exercises added in 0007. Safe to run again.
- `supabase/migrations/0010_plan_templates.sql`: the 15 ready-made plans (with goal and cover). Safe to run again.
- `supabase/migrations/0011_fix_account_delete.sql`: required. Without it, deleting an account with a custom exercise in a program fails. Safe to run again.

### 1b. Privacy (free)
Follow "Steps for you" in `docs/PRIVACY-COMPLIANCE.md`: sign the Supabase DPA, note the server region, and decide on the controller name.

### 2. Keep the free database awake
The free Supabase plan pauses after 7 days with no activity. `.github/workflows/keep-supabase-awake.yml` reads one row twice a week to prevent that.

1. GitHub → the Plato repo → Settings → Secrets and variables → Actions → **New repository secret**, twice:
   - `SUPABASE_URL` = the `EXPO_PUBLIC_SUPABASE_URL` value from `.env`
   - `SUPABASE_ANON_KEY` = the `EXPO_PUBLIC_SUPABASE_ANON_KEY` value from `.env`
2. Actions tab → "Keep Supabase awake" → **Run workflow**, and check it turns green.

If the repo is public, GitHub switches scheduled jobs off after 60 days with no commits. It emails you first; click to re-enable.

### 3. Emails that actually arrive (Resend, free up to 3,000 a month)
**Decided 27 Nov 2026: wait until just before the public launch.** Supabase's built-in email is enough for testing and the TestFlight beta. Resend only emails other people once you own a domain (about $10–15 a year), so buy the domain then.

Supabase's built-in email sends only a few messages an hour, so sign-up confirmations and password resets fail once several people register.
1. Sign up at resend.com.
2. Domains → add a domain. You need one for real use; without one, Resend only sends to your own address, which is fine for testing.
3. API Keys → create a key.
4. Supabase → Authentication → Emails → SMTP Settings → enable custom SMTP:
   - Host `smtp.resend.com`, port `465`
   - User `resend`, password = the API key
   - Sender = `no-reply@<your domain>`, name `Plato`
5. Authentication → Rate Limits: raise "emails per hour" (e.g. 30).

### 4. Redirect URL
Supabase → Authentication → URL Configuration:
- **Site URL:** `https://ori23121997.github.io/plato-site/` (Supabase sends people here when a link's return address isn't allowed; the default `localhost:3000` shows a server error on phones).
- **Redirect URLs:** add `plato://**` and `https://ori23121997.github.io/plato-site/reset.html**` (the password-reset page, which opens the app). Needed for password reset and Google sign-in links. While testing in Expo Go, also add `exp://**` (Expo Go's own links); delete it before the public launch, since any Expo Go app could match it.

## Before the App Store

### 5. Apple Developer account ($99 a year)
developer.apple.com/programs → enroll as an individual. Approval takes 1–2 days.

### 6. Sign in with Apple is required
The app offers Google sign-in, so Apple requires Sign in with Apple too (App Review guideline 4.8).
1. Apple Developer → Identifiers → `com.origerstein.plato` → enable **Sign in with Apple**.
2. Supabase → Authentication → Providers → Apple → enable. Client ID = `com.origerstein.plato`.
3. In `.env` set `EXPO_PUBLIC_ENABLE_APPLE=true`.

### 7. Demo account for Apple's reviewers
Sign up in the app with a new email you control, e.g. `plato.gymapp+review@gmail.com`. Create one sample plan with 3 exercises and finish one workout.

Put the email and password only in App Store Connect → App Review Information, never in the repo.

### 8. Expo account and first build (free tier)
Run these in this folder:
```powershell
npm install -g eas-cli
```
```powershell
eas login
```
```powershell
eas init
```
```powershell
eas build --platform ios --profile production
```
`eas init` links the project and writes its id into `app.json`, so commit that change. The build asks for your Apple login and creates the certificates for you. The free tier includes a limited number of iOS builds a month, which is plenty.

### 9. Crash reports and quick fixes (after the first build works)
These need a real build, so they're added at this step, not in Expo Go. Ask Claude to do it:
- **EAS Update:** run `npx expo install expo-updates`, then `eas update:configure`. It lets you ship JavaScript fixes without a new App Review.
- **Sentry, free plan:** run `npx expo install @sentry/react-native` and set it up with the Sentry wizard. You'll get an email when the app crashes on someone's phone.

### 10. Support, privacy and terms web pages (free)
Apple asks for a Support URL and a Privacy Policy URL. The pages are ready in `docs/`: `support.html`, `privacy.html`, `terms.html` and `index.html`. The Plato repo is private, and GitHub Pages is free only for public repos, so put just these four files in a small public repo:
1. github.com → **New repository** → name `plato-site`, **Public** → Create.
2. **Add file → Upload files** → drag in the 4 files from `docs/` → Commit.
3. The new repo → Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)` → Save. Wait 1–2 minutes.
4. Check the pages open:
   - Support URL: `https://ori23121997.github.io/plato-site/support.html`
   - Privacy Policy URL: `https://ori23121997.github.io/plato-site/privacy.html`
5. After changing a page in `docs/`, upload it to `plato-site` again.

### 11. App Store Connect
1. appstoreconnect.apple.com → My Apps → **+** → New App: iOS, Hebrew, bundle id `com.origerstein.plato`, SKU `plato`.
2. Fill the listing from `docs/app-store-listing.md`: name, subtitle, description, keywords, URLs, review notes, privacy labels.
3. Take the screenshots on your phone. Apple needs the 6.9" and 6.5" sizes, and screenshots from a recent large iPhone (Pro Max / Plus) fit.

### 12. TestFlight beta (1–2 weeks)
1. `eas submit --platform ios --latest` uploads the build.
2. App Store Connect → TestFlight → add yourself, then 5–10 friends as **external testers**. The first external build gets a short review of about a day.
3. Collect what breaks, fix it, build again.
4. When it's stable: App Store tab → choose the build → **Submit for Review**.

## Notes kept for later
- **Two iPhones on one account:** the last save wins. A workout edited on two phones while both are offline keeps the version that syncs last. This is fine for one person with one phone; revisit if people share accounts.
- **Local storage size:** all history is saved as one block on the phone. That's fine for years of normal use (about 5 MB per 1,000 workouts). Split it only if saving feels slow.
- **Backups:** the free Supabase plan has no backups you can download. Once a month:
  1. Install the free PostgreSQL command-line tools (postgresql.org → Download → Windows, choose only "Command Line Tools").
  2. Supabase → Connect → copy the **Session pooler** connection string.
  3. Run `pg_dump "<connection string>" --no-owner -f plato-backup-YYYY-MM.sql` and type the database password when asked.
  4. The file holds every user's data: keep it only on your own computer or a private, encrypted drive, never in the repo. Delete backups older than 3 months (the privacy policy promises this).
- **Usage numbers:** paste `supabase/queries/usage-stats.sql` into the SQL editor: accounts, new sign-ups, workouts and active users per week. Counts only, no personal data.
- **Forcing an update:** after a change that old app versions can't handle, run in the SQL editor: `update public.app_config set min_ios_version = '1.2.0', store_url = 'https://apps.apple.com/app/id<APP_ID>' where id = 1;`. Older builds then show "please update" instead of the app. Set it back to `null` to undo.
