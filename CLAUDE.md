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
- UI text only in `src/strings/he.ts`; colors in `src/theme`. Under RTL, `textAlign: 'left'` means start for `<Text>` only. iOS `TextInput` is not RTL-flipped, so inputs use physical `textAlign: 'right'` + `writingDirection: 'rtl'` (see `styles.input` in `src/components/ui.tsx`).
