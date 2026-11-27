# CLAUDE.md

Guidance for Claude Code in this repository. See also `AGENTS.md` (Expo rules: always `npx expo install`, check versioned docs for SDK 58, never hand-edit `ios/`/`android/`).

## Project
**Plato**: Hebrew-only (forced RTL) iOS gym tracker. Brand: loaded-bar logo (`src/components/platoLogoSvg.ts`, regenerate icons with `npm run icons`) and kg plate colors in `src/theme` (blue = primary fills, `primaryText` for blue text/icons on dark, green = completed sets, yellow = records, red = danger only). Internal ids are `plato` too: app.json `slug`, `scheme` (`plato://`, must be in Supabase's Redirect URLs) and bundle id `com.origerstein.plato` (fixed forever once published). Persisted store names are `plato-*`; `src/stores/storage.ts` moves data saved under the old `raccoonreps-*` keys on first launch. Renaming a store key without such a fallback wipes users' local data. Expo SDK 58 + Expo Router + TypeScript, Supabase backend, offline-first. Development happens on Windows with Expo Go. Keep everything working in **Expo Go**: avoid native modules Expo Go lacks (e.g. MMKV), because the user wants $0 cost until publishing.

## Commands
- `npm start`: dev server
- `npm test`: Jest (jest-expo preset, mocks in `jest.setup.js`)
- `npm run lint` / `npm run typecheck`: run both before calling work done
- `npx expo-doctor`
- Node may not be on PATH in Bash: `export PATH="/c/Program Files/nodejs:$PATH"`

## Architecture
- `app/`: routes. Auth gating is in `app/_layout.tsx` via `Stack.Protected` on `useAuth().status` (`signedOut` | `needsProfile` | `ready`). Right after sign-up, `onboardingFor` (settings store, the new account's email or id; read with `useOnboardingPending()`) shows `app/onboarding/{weight,height,level}` instead of the tabs.
- `src/stores/data.ts`: persisted Zustand store. It's the UI's source of truth.
  - Mutations update local state, then `enqueue(...)` ops to the outbox. New tables need row mappers there.
  - `sync()` = flush the outbox, then pull, but only when the outbox is empty.
  - Flush (`src/lib/sync/outbox.ts`): waits for a valid session. Network, auth, 408/429 and 5xx errors keep the op for later; only permanent data errors drop it.
  - Pull (`src/lib/sync/pull.ts`): every list is paged past Supabase's 1000-row cap. Workouts are pulled incrementally from `workoutsCursor` (server `updated_at`), plus the id list to catch deletions. A full pull runs daily, and immediately if a server workout is missing locally.
- `src/stores/activeWorkout.ts`: live workout plus the rest timer (absolute `endsAt`, plus a local notification).
- `src/stores/programDraft.ts`: program-editor draft shared with the exercise-picker modal.
- `src/stores/settings.ts`: device-only preferences, not synced: keep screen awake, units (`metric` | `imperial`), `lengthUnit` (`cm` | `in`), `onboardingFor`. Weeks always start on Sunday (the first-day-of-week setting was removed). It loads asynchronously, so the root layout waits for `useSettingsHydrated()`.
- **Units:** two settings, each a segmented control (`Segmented` in `ui.tsx`) on `app/settings/units.tsx`: weight `units` (kg | lb) and `lengthUnit` for height and body measurements (cm | in, plain inches, not feet). Data is always stored in kg/cm. Convert only for display and input with `useUnits()` (`src/lib/useUnits.ts`) and `WeightStepper`. Distance is a third setting, `distanceUnit` (km | mi), stored in meters.
- **Cardio:** exercises with `muscle_group === 'cardio'` (`isCardio()` in `models.ts`) are logged as segments of time + distance instead of sets of reps × weight (`CardioTargets` in `app/program/exercise.tsx`, `CardioInputs` in `app/session.tsx`, text via `fmtCardio` in `activeWorkout.ts`, pace via `useUnits().paceText`). `data.ts` sends the two columns only when they are set, so strength sets still sync on a DB without 0008.
- `supabase/migrations/`: `0001_init.sql` = schema, RLS, `handle_new_user` trigger (creates the profile from sign-up metadata), `username_available` and `delete_my_account` RPCs. Later files add to it (`0002`: `profiles.goal`; `0003`: exercise videos; `0004`: set changes bump the workout's `updated_at`, for incremental sync; `0005`: `app_config.min_ios_version`, read at launch by `useUpdateRequired()` to block too-old builds; `0006`: `feedback` table for Settings → Send feedback, insert-only, 20 a day per user; `0007`: about 65 more global exercises, without videos; `0008`: `duration_sec` and `distance_m` on `program_exercises` and `workout_sets`, for cardio). Usage-count queries are in `supabase/queries/`. Run each new one in the Supabase SQL editor.
- UI text only in `src/strings/he.ts`; colors in `src/theme`. No English for now: an earlier attempt (commit b3fbbc4, reverted) broke RTL in Expo Go.
- Launch steps done outside the code (Supabase, GitHub secrets, Apple, EAS, App Store) are in `docs/LAUNCH.md`. The listing text is in `docs/app-store-listing.md`, the privacy page in `docs/privacy.html`.
- **Privacy (Israeli law):** `docs/PRIVACY-COMPLIANCE.md`. Any new kind of collected data or outside service (analytics, Sentry) must first be added to the privacy text in both `he.ts` (`privacy`) and `docs/privacy.html`. Body measurements stay optional. `app/privacy.tsx` and `app/terms.tsx` are outside the auth guards, because the sign-up checkbox links to them (`PrivacyConsent`). Terms text lives in `he.ts` `terms`; `docs/terms.html` is generated from the same text, so edit both. `docs/support.html` repeats the `he.ts` `faq` the same way. The public copies of these pages live in the separate public repo `plato-site` (GitHub Pages; the code repo is private), so re-upload a page there after changing it. In the app, privacy and terms links call `openPolicy()` (`src/lib/openPolicy.ts`), which opens those web pages in a Safari sheet; the built-in `app/privacy.tsx` / `app/terms.tsx` are only a fallback. Small suggestions go to in-app feedback; the support email is for serious matters.

## Exercise YouTube guides
- **Search:** the exercise picker uses `searchExercises()` (`src/lib/exerciseSearch.ts`): spelling-insensitive Hebrew, any word order, small typos, and a nickname list (`SYNONYMS`, e.g. בנץ' → לחיצת חזה). Add nicknames there when users report a search that found nothing.
- **Data:** each exercise from the first seed has a curated 2-4 min form video (the 0007 ones have none yet) in `exercises.default_youtube_url` (a direct `watch?v=` link). The full name → link list, with each video's length and channel, is in `supabase/migrations/0003_exercise_videos.sql` (updates an existing DB; run it in the Supabase SQL editor) and `supabase/seed.sql` (fresh DB). To change a video, edit both files.
- **In the app:** `data.ts` pulls it with the exercises. A program exercise's own `youtube_url` overrides it, and `activeWorkout.ts` resolves `pe.youtube_url || ex.default_youtube_url` into each live-workout exercise's `youtube_url`.
- **UI:** `src/components/YouTubeGuide.tsx` is a ready "▶ watch guide" button. Direct links play in an in-app sheet (`react-native-youtube-iframe`); other links open with `Linking.openURL`. It is not on any screen yet (the redesign removed it). To add it: `<YouTubeGuide url={exercise.youtube_url} title={exercise.name_he} />` in `app/session.tsx`, `app/program/[id].tsx` or `app/program/pick-exercise.tsx`.
- Picking videos: search YouTube, keep 2-4 min tutorials matching the exact variation and equipment, and check that embedding is allowed (`https://www.youtube.com/oembed?url=<link>` returns 200).

## Screen-fit check (required after every UI change)
Screens overflowing the phone has happened several times: content cut off, pushed off the side, hidden under the tab bar, keyboard or home indicator. After any change to a screen or component, check every screen it appears on before calling the work done:
- **Width:** assume the smallest iPhone, 375pt wide. With `Screen`'s 16pt padding, that leaves 343pt per row. Add up the fixed widths in each `flexDirection: 'row'` (two `Stepper`s plus labels, buttons with long Hebrew text); if they can exceed 343, wrap the row (`flexWrap: 'wrap'`) or stack it.
- **Text:** a `<T>` inside a row needs `flex: 1` or `flexShrink: 1`, or long Hebrew text pushes its siblings off-screen. Avoid fixed `width`/`height` on anything that holds text.
- **Height:** screens that can grow must scroll (`Screen` scrolls by default; `scroll={false}` screens and modals don't). Floating elements (e.g. `RestTimer`) must not cover the last item: add bottom padding.
- **Under the header (iOS 26):** some stack screens are laid out under the navigation bar and some are already pushed below it, so never assume either. Use `Screen`, or `useHeaderOverlap()` from `src/components/ui.tsx` for your own list (it measures the real overlap; attach its `ref`/`onLayout` to the root view). Padding by the full header height has made screens start too low. Never use `contentInsetAdjustmentBehavior="automatic"`: iOS applies it after the screen opens without moving the scroll position, so the top stays hidden under the header until the user scrolls.
- **Safe areas: pad with `useSafeAreaInsets()`, never `<SafeAreaView>`.** Inside modals (`session`, sheets) iOS shows the screen in a separate view layer where `SafeAreaView` sometimes can't find its provider and pads nothing, so the top lands under the clock/notch. `Screen` already does this for you.
- **Safe areas:** full-screen modals (`session`) and custom sheets (`YouTubeGuide`) need safe-area insets for the notch and home indicator.
- **Keyboard:** fields near the bottom must stay visible while typing.
- Then ask the user to open the changed screens in Expo Go on their phone, and list those screens by name.

## RTL
Under RTL, `textAlign: 'left'` means start for `<Text>` only. iOS `TextInput` is not RTL-flipped, so inputs use physical `textAlign: 'right'` + `writingDirection: 'rtl'` (see `styles.input` in `src/components/ui.tsx`). Never use a bare `<Switch>`: under forced RTL it draws shifted and cut off. Use `Toggle` from `ui.tsx` (a fixed-size LTR box around it).
