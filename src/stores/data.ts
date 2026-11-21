import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { newId } from '../lib/id';
import { supabase } from '../lib/supabase';
import { flushOutbox, Op, OpInput } from '../lib/sync/outbox';
import type { Exercise, Measurement, Profile, Program, ProgramExercise, Workout } from '../types/models';

/**
 * The device is the source of truth for the UI. Changes are applied here first (so everything works
 * offline) and queued in `outbox`; `sync()` pushes the queue and then pulls fresh server data.
 */
interface DataState {
  userId: string | null;
  profile: Profile | null;
  measurements: Measurement[];
  exercises: Exercise[];
  programs: Program[];
  workouts: Workout[];
  outbox: Op[];
  /** Ops the server rejected (oldest first). Retried on every sync; their items are kept on the device. */
  failed: FailedOp[];
  syncing: boolean;
  lastSyncAt: string | null;

  bindUser: (userId: string) => void;
  reset: () => void;
  sync: () => Promise<void>;
  /** Gives up on the rejected changes: their items go back to the server's version at the next pull. */
  discardFailed: () => void;

  setProfile: (p: Profile) => void;
  updateProfile: (patch: Partial<Omit<Profile, 'id'>>) => void;
  addMeasurement: (m: { weight_kg?: number | null; height_cm?: number | null }) => void;
  addCustomExercise: (e: Pick<Exercise, 'name_he' | 'muscle_group'>) => Exercise;
  saveProgram: (p: Program) => void;
  deleteProgram: (id: string) => void;
  addWorkout: (w: Workout) => void;
  updateWorkoutNote: (id: string, note: string | null) => void;
  updateWorkoutSetNote: (workoutId: string, setId: string, note: string | null) => void;
  deleteWorkout: (id: string) => void;
}

const empty = {
  userId: null,
  profile: null,
  measurements: [],
  exercises: [],
  programs: [],
  workouts: [],
  outbox: [],
  failed: [],
  syncing: false,
  lastSyncAt: null,
};

export type FailedOp = Op & { error: string };

/** How many local items have changes the server refused (what the sync-problem banner shows). */
export const failedItemCount = (failed: FailedOp[]) => new Set(failed.map((o) => o.ref ?? o.id)).size;

/**
 * Server rows replace local ones at a pull, except items with rejected changes: those keep the
 * local version (or stay deleted), so the user doesn't lose them while the change waits.
 */
function keepHeld<T extends { id: string }>(
  kind: string,
  server: T[],
  local: T[],
  held: Set<string>,
  order: (a: T, b: T) => number,
): T[] {
  if (![...held].some((r) => r.startsWith(`${kind}:`))) return server;
  const isHeld = (x: T) => held.has(`${kind}:${x.id}`);
  return [...local.filter(isHeld), ...server.filter((x) => !isHeld(x))].sort(order);
}
const newestFirst = (key: string) => (a: any, b: any) => String(b[key] ?? '').localeCompare(String(a[key] ?? ''));

// ---------- row mappers (local nested shape <-> flat DB rows) ----------
const num = (v: unknown) => (v === null || v === undefined ? null : Number(v));

function programRows(p: Program, userId: string) {
  const program = { id: p.id, user_id: userId, nickname: p.nickname, notes: p.notes };
  const exercises = p.exercises.map((e, i) => ({
    id: e.id,
    program_id: p.id,
    exercise_id: e.exercise_id,
    order_index: i,
    sets: e.sets,
    reps_min: e.reps_min,
    reps_max: e.reps_max,
    weight_kg: e.weight_kg,
    rest_seconds: e.rest_seconds,
    timer_enabled: e.timer_enabled,
    youtube_url: e.youtube_url,
    notes: e.notes,
  }));
  const sets = p.exercises.flatMap((e) =>
    e.set_details.map((s) => ({ program_exercise_id: e.id, ...s })),
  );
  return { program, exercises, sets };
}

function workoutRows(w: Workout, userId: string) {
  const { sets, ...rest } = w;
  return {
    workout: { ...rest, user_id: userId },
    sets: sets.map((s) => ({ ...s, workout_id: w.id })),
  };
}

function mapProgram(r: any): Program {
  return {
    id: r.id,
    nickname: r.nickname,
    notes: r.notes,
    updated_at: r.updated_at,
    exercises: ((r.program_exercises ?? []) as any[])
      .sort((a, b) => a.order_index - b.order_index)
      .map(
        (e): ProgramExercise => ({
          id: e.id,
          exercise_id: e.exercise_id,
          order_index: e.order_index,
          sets: e.sets,
          reps_min: e.reps_min,
          reps_max: e.reps_max,
          weight_kg: num(e.weight_kg),
          rest_seconds: e.rest_seconds,
          timer_enabled: e.timer_enabled,
          youtube_url: e.youtube_url,
          notes: e.notes,
          set_details: ((e.program_sets ?? []) as any[])
            .sort((a, b) => a.set_index - b.set_index)
            .map((s) => ({
              set_index: s.set_index,
              reps_min: s.reps_min,
              reps_max: s.reps_max,
              weight_kg: num(s.weight_kg),
              note: s.note,
            })),
        }),
      ),
  };
}

function mapWorkout(r: any): Workout {
  const { workout_sets, user_id: _u, created_at: _c, updated_at: _up, ...rest } = r;
  return {
    ...rest,
    sets: ((workout_sets ?? []) as any[])
      .map((s) => {
        const { workout_id: _w, ...set } = s;
        return { ...set, weight_kg: num(s.weight_kg) };
      })
      .sort((a, b) => a.exercise_order - b.exercise_order || a.set_index - b.set_index),
  };
}

export const useData = create<DataState>()(
  persist(
    (set, get) => {
      /** Queues ops for one local item (`ref`, e.g. "workout:<id>") and starts a sync. */
      const enqueue = (ref: string, ...ops: OpInput[]) => {
        set((s) => ({ outbox: [...s.outbox, ...ops.map((o) => ({ ref, ...o, id: newId() }) as Op)] }));
        void get().sync();
      };
      const uid = () => {
        const id = get().userId;
        if (!id) throw new Error('No signed-in user');
        return id;
      };

      return {
        ...empty,

        bindUser: (userId) => {
          if (get().userId !== userId) set({ ...empty, userId });
        },
        reset: () => set({ ...empty }),

        sync: async () => {
          if (get().syncing || !get().userId) return;
          set({ syncing: true });
          const pending = new Set(get().outbox.map((o) => o.id));
          let online = false;
          try {
            // Rejected ops are older than everything in the outbox, so retrying them first keeps order.
            const { done, rejected, offline } = await flushOutbox([...get().failed, ...get().outbox]);
            online = !offline;
            const sent = new Set(done);
            const refused = new Map(rejected.map((r) => [r.id, r.error]));
            set((s) => ({
              failed: [
                ...s.failed.filter((o) => !sent.has(o.id)).map((o) => ({ ...o, error: refused.get(o.id) ?? o.error })),
                ...s.outbox.filter((o) => refused.has(o.id)).map((o) => ({ ...o, error: refused.get(o.id)! })),
              ],
              outbox: s.outbox.filter((o) => !sent.has(o.id) && !refused.has(o.id)),
            }));
            if (offline || get().outbox.length > 0) return; // pull only when local queue is clean

            const userId = uid();
            const [profile, measurements, exercises, programs, workouts] = await Promise.all([
              supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
              supabase.from('body_measurements').select('*').order('measured_at', { ascending: false }).limit(200),
              supabase.from('exercises').select('*').order('name_he'),
              supabase.from('programs').select('*, program_exercises(*, program_sets(*))').order('updated_at', { ascending: false }),
              supabase.from('workouts').select('*, workout_sets(*)').order('started_at', { ascending: false }),
            ]);
            const failed = [profile, measurements, exercises, programs, workouts].find((r) => r.error);
            if (failed) {
              console.warn('[sync] pull failed:', failed.error?.message);
              return;
            }
            // Something may have been queued while we were pulling; keep local data in that case.
            if (get().outbox.length > 0 || get().userId !== userId) return;
            const s = get();
            const held = new Set(s.failed.map((o) => o.ref).filter((r): r is string => !!r));
            set({
              profile: held.has('profile') ? s.profile : ((profile.data as Profile | null) ?? s.profile),
              measurements: keepHeld(
                'measurement',
                (measurements.data ?? []).map((m) => ({
                  ...m,
                  weight_kg: num(m.weight_kg),
                  height_cm: num(m.height_cm),
                })) as Measurement[],
                s.measurements,
                held,
                newestFirst('measured_at'),
              ),
              exercises: keepHeld('exercise', (exercises.data ?? []) as Exercise[], s.exercises, held, (a, b) =>
                a.name_he.localeCompare(b.name_he),
              ),
              programs: keepHeld('program', (programs.data ?? []).map(mapProgram), s.programs, held, newestFirst('updated_at')),
              workouts: keepHeld('workout', (workouts.data ?? []).map(mapWorkout), s.workouts, held, newestFirst('started_at')),
              lastSyncAt: new Date().toISOString(),
            });
          } catch (e) {
            online = false; // don't loop on an unexpected error; the next trigger retries
            console.warn('[sync] error', e);
          } finally {
            set({ syncing: false });
            // Changes made while this sync ran called sync() and were skipped; send them now.
            if (online && get().outbox.some((o) => !pending.has(o.id))) await get().sync();
          }
        },

        discardFailed: () => {
          set({ failed: [] });
          void get().sync();
        },

        setProfile: (p) => set({ profile: p }),

        updateProfile: (patch) => {
          const p = get().profile;
          if (!p) return;
          set({ profile: { ...p, ...patch } });
          enqueue('profile', { kind: 'update', table: 'profiles', match: { id: p.id }, patch });
        },

        addMeasurement: ({ weight_kg = null, height_cm = null }) => {
          const m: Measurement = {
            id: newId(),
            user_id: uid(),
            weight_kg,
            height_cm,
            measured_at: new Date().toISOString(),
          };
          set((s) => ({ measurements: [m, ...s.measurements] }));
          enqueue(`measurement:${m.id}`, { kind: 'upsert', table: 'body_measurements', rows: [{ ...m }] });
          if (height_cm != null && get().profile) {
            set((s) => ({ profile: s.profile && { ...s.profile, height_cm } }));
            enqueue('profile', { kind: 'update', table: 'profiles', match: { id: uid() }, patch: { height_cm } });
          }
        },

        addCustomExercise: ({ name_he, muscle_group }) => {
          const e: Exercise = {
            id: newId(),
            name_he,
            name_en: name_he,
            muscle_group,
            equipment: null,
            default_youtube_url: null,
            is_custom: true,
            owner_id: uid(),
          };
          set((s) => ({ exercises: [...s.exercises, e] }));
          enqueue(`exercise:${e.id}`, { kind: 'upsert', table: 'exercises', rows: [{ ...e }] });
          return e;
        },

        saveProgram: (p) => {
          const saved = { ...p, updated_at: new Date().toISOString() };
          set((s) => ({
            programs: [saved, ...s.programs.filter((x) => x.id !== p.id)],
          }));
          const rows = programRows(saved, uid());
          // Replace the program's exercise list (cascade removes old per-set rows).
          enqueue(
            `program:${p.id}`,
            { kind: 'upsert', table: 'programs', rows: [rows.program] },
            { kind: 'delete', table: 'program_exercises', column: 'program_id', value: p.id },
            { kind: 'upsert', table: 'program_exercises', rows: rows.exercises },
            { kind: 'upsert', table: 'program_sets', rows: rows.sets, onConflict: 'program_exercise_id,set_index' },
          );
        },

        deleteProgram: (id) => {
          set((s) => ({ programs: s.programs.filter((p) => p.id !== id) }));
          enqueue(`program:${id}`, { kind: 'delete', table: 'programs', column: 'id', value: id });
        },

        addWorkout: (w) => {
          set((s) => ({ workouts: [w, ...s.workouts] }));
          const rows = workoutRows(w, uid());
          enqueue(
            `workout:${w.id}`,
            { kind: 'upsert', table: 'workouts', rows: [rows.workout] },
            { kind: 'upsert', table: 'workout_sets', rows: rows.sets },
          );
        },

        updateWorkoutNote: (id, note) => {
          set((s) => ({ workouts: s.workouts.map((w) => (w.id === id ? { ...w, note } : w)) }));
          enqueue(`workout:${id}`, { kind: 'update', table: 'workouts', match: { id }, patch: { note } });
        },

        updateWorkoutSetNote: (workoutId, setId, note) => {
          set((s) => ({
            workouts: s.workouts.map((w) =>
              w.id === workoutId ? { ...w, sets: w.sets.map((x) => (x.id === setId ? { ...x, note } : x)) } : w,
            ),
          }));
          enqueue(`workout:${workoutId}`, { kind: 'update', table: 'workout_sets', match: { id: setId }, patch: { note } });
        },

        deleteWorkout: (id) => {
          set((s) => ({ workouts: s.workouts.filter((w) => w.id !== id) }));
          enqueue(`workout:${id}`, { kind: 'delete', table: 'workouts', column: 'id', value: id });
        },
      };
    },
    {
      name: 'raccoonreps-data',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ syncing: _s, ...rest }) => rest,
    },
  ),
);
