# CLAUDE.md

Guidance for Claude Code in this repository. See also `AGENTS.md` (Expo rules: always `npx expo install`, check versioned docs for SDK 58, never hand-edit `ios/`/`android/`).

## Project
RaccoonReps: Hebrew-only (forced RTL) iOS gym tracker. Expo SDK 58 + Expo Router + TypeScript, Supabase backend, offline-first. Development happens on Windows with Expo Go. Keep everything working in **Expo Go**: avoid native modules Expo Go lacks (e.g. MMKV), because the user wants $0 cost until publishing.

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
- `src/stores/settings.ts`: device-only preferences (first day of week, keep screen awake), not synced.
- `supabase/migrations/`: `0001_init.sql` = schema, RLS, `handle_new_user` trigger (creates the profile from sign-up metadata), `username_available` and `delete_my_account` RPCs. Later files add to it (`0002`: `profiles.goal`); run each new one in the Supabase SQL editor.
- UI text only in `src/strings/he.ts`; colors in `src/theme`.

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
Under RTL, `textAlign: 'left'` means start for `<Text>` only. iOS `TextInput` is not RTL-flipped, so inputs use physical `textAlign: 'right'` + `writingDirection: 'rtl'` (see `styles.input` in `src/components/ui.tsx`).
