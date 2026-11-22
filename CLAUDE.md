# CLAUDE.md

Guidance for Claude Code in this repository. See also `AGENTS.md` (Expo rules: always `npx expo install`, check versioned docs for SDK 58, never hand-edit `ios/`/`android/`).

## Project
**Plato**: iOS gym tracker in Hebrew (RTL, the default) and English (LTR). Brand: loaded-bar logo (`src/components/platoLogoSvg.ts`, regenerate icons with `npm run icons`) and kg plate colors in `src/theme` (blue = primary fills, `primaryText` for blue text/icons on dark, green = completed sets, yellow = records, red = danger only). Internal ids are `plato` too: app.json `slug`, `scheme` (`plato://`, must be in Supabase's Redirect URLs) and bundle id `com.origerstein.plato` (fixed forever once published). Persisted store names are `plato-*`; `src/stores/storage.ts` moves data saved under the old `raccoonreps-*` keys on first launch. Renaming a store key without such a fallback wipes users' local data. Expo SDK 58 + Expo Router + TypeScript, Supabase backend, offline-first. Development happens on Windows with Expo Go. Keep everything working in **Expo Go**: avoid native modules Expo Go lacks (e.g. MMKV), because the user wants $0 cost until publishing.

## Commands
- `npm start`: dev server
- `npm test`: Jest (jest-expo preset, mocks in `jest.setup.js`)
- `npm run lint` / `npm run typecheck`: run both before calling work done
- `npx expo-doctor`
- Node may not be on PATH in Bash: `export PATH="/c/Program Files/nodejs:$PATH"`

## Architecture
- `app/`: routes. Auth gating is in `app/_layout.tsx` via `Stack.Protected` on `useAuth().status` (`signedOut` | `needsProfile` | `ready`).
- `src/stores/data.ts`: persisted Zustand store. It's the UI's source of truth. Mutations update local state, then `enqueue(...)` ops to the outbox; `sync()` = flush outbox, then pull (only when the outbox is empty). New tables need row mappers there.
- `src/stores/activeWorkout.ts`: live workout plus the rest timer (absolute `endsAt`, plus a local notification).
- `src/stores/programDraft.ts`: program-editor draft shared with the exercise-picker modal.
- `src/stores/settings.ts`: device-only preferences (first day of week, keep screen awake, units `metric`|`imperial`, `onboardingPending` = show the weight/height/level screens in `app/onboarding/` after sign-up), not synced. Weights/heights are always stored in kg/cm; convert only for display with `useUnits()` (`src/lib/useUnits.ts`) and `WeightStepper`.
- `supabase/migrations/`: `0001_init.sql` = schema, RLS, `handle_new_user` trigger (creates the profile from sign-up metadata), `username_available` and `delete_my_account` RPCs. Later files add to it (`0002`: `profiles.goal`; `0003`: exercise videos); run each new one in the Supabase SQL editor.
- UI text only in `src/strings/he.ts` and `src/strings/en.ts` (same keys; TypeScript flags a missing English key). Screens import `tr` from `@/src/strings`, never `he` directly. The language is read synchronously at startup (`expo-sqlite/kv-store`); `setLanguage()` saves it, flips RTL/LTR and reloads. Use `exerciseName(ex)` for exercise names and `locale` for dates. Colors in `src/theme`.

## Exercise YouTube guides
- **Data:** each global exercise has a curated 2-4 min form video in `exercises.default_youtube_url` (a direct `watch?v=` link). The full name → link list, with each video's length and channel, is in `supabase/migrations/0003_exercise_videos.sql` (updates an existing DB; run it in the Supabase SQL editor) and `supabase/seed.sql` (fresh DB). To change a video, edit both files.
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
Under RTL, `textAlign: 'left'` means start for `<Text>` only. iOS `TextInput` is not RTL-flipped, so inputs spread `inputAlign` from `@/src/strings` (physical right + `writingDirection: 'rtl'` in Hebrew, left in English; see `styles.input` in `src/components/ui.tsx`). Direction-dependent icons (chevrons) check `isRTL`.
