import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { newId } from '../lib/id';
import { supabase } from '../lib/supabase';
import { flushOutbox, Op, OpInput } from '../lib/sync/outbox';
import { fetchAll, fetchAllIds, mergeWorkouts, needsFullPull, nextCursor } from '../lib/sync/pull';
import { isCardio, type Exercise, type Measurement, type PlanTemplate, type Profile, type Program, type ProgramExercise, type Workout } from '../types/models';
import { persistStorage } from './storage';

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
  /** Ready-made plans from the library (read-only, refreshed on every sync). */
  templates: PlanTemplate[];
  outbox: Op[];
  syncing: boolean;
  lastSyncAt: string | null;
  /** Server time from which the next pull asks for changed workouts (null = pull everything). */
  workoutsCursor: string | null;
  /** When the whole history was last re-read (the daily safety net). */
  lastFullPullAt: string | null;

  bindUser: (userId: string) => void;
  reset: () => void;
  sync: () => Promise<void>;

  setProfile: (p: Profile) => void;
  updateProfile: (patch: Partial<Omit<Profile, 'id'>>) => void;
  addMeasurement: (m: { weight_kg?: number | null; height_cm?: number | null }) => void;
  addCustomExercise: (e: Pick<Exercise, 'name_he' | 'muscle_group'>) => Exercise;
  saveProgram: (p: Program) => void;
  deleteProgram: (id: string) => void;
  /** Copies a ready-made plan into the user's programs, one per day; returns how many were added. */
  addPlanTemplate: (t: PlanTemplate) => number;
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
  templates: [],
  outbox: [],
  syncing: false,
  lastSyncAt: null,
  workoutsCursor: null,
  lastFullPullAt: null,
};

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
    // only sent when set, so strength plans keep working on a database without 0008
    ...(e.duration_sec != null ? { duration_sec: e.duration_sec } : {}),
    ...(e.distance_m != null ? { distance_m: e.distance_m } : {}),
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
    // cardio fields only when set, so strength workouts keep working on a database without 0008
    sets: sets.map(({ duration_sec, distance_m, ...s }) => ({
      ...s,
      workout_id: w.id,
      ...(duration_sec != null ? { duration_sec } : {}),
      ...(distance_m != null ? { distance_m } : {}),
    })),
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
          duration_sec: e.duration_sec ?? null,
          distance_m: num(e.distance_m),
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
        return { ...set, weight_kg: num(s.weight_kg), duration_sec: s.duration_sec ?? null, distance_m: num(s.distance_m) };
      })
      .sort((a, b) => a.exercise_order - b.exercise_order || a.set_index - b.set_index),
  };
}

export const useData = create<DataState>()(
  persist(
    (set, get) => {
      const enqueue = (...ops: OpInput[]) => {
        set((s) => ({ outbox: [...s.outbox, ...ops.map((o) => ({ ...o, id: newId() }) as Op)] }));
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
          try {
            const pending = get().outbox;
            const { done, offline } = await flushOutbox(pending);
            set((s) => ({ outbox: s.outbox.filter((o) => !done.includes(o.id)) }));
            if (offline || get().outbox.length > 0) return; // pull only when local queue is clean

            const userId = uid();
            const full = needsFullPull(get().workoutsCursor, get().lastFullPullAt);
            const cursor = full ? null : get().workoutsCursor;
            // Every list is read page by page (Supabase stops at 1000 rows). Workouts, the list that keeps
            // growing, are pulled incrementally: only rows changed since the cursor, plus the id list to
            // notice workouts deleted on another device. Once a day the whole history is re-read anyway.
            const [profile, measurements, exercises, programs, workoutIds, changedWorkouts] = await Promise.all([
              supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
              fetchAll<any>((from, to) =>
                supabase.from('body_measurements').select('*').order('measured_at', { ascending: false }).order('id').range(from, to),
              ),
              fetchAll<any>((from, to) => supabase.from('exercises').select('*').order('name_he').order('id').range(from, to)),
              fetchAll<any>((from, to) =>
                supabase
                  .from('programs')
                  .select('*, program_exercises(*, program_sets(*))')
                  .order('updated_at', { ascending: false })
                  .order('id')
                  .range(from, to),
              ),
              fetchAllIds((afterId, limit) => {
                let q = supabase.from('workouts').select('id');
                if (afterId) q = q.gt('id', afterId);
                return q.order('id').limit(limit);
              }),
              fetchAll<any>((from, to) => {
                let q = supabase.from('workouts').select('*, workout_sets(*)');
                if (cursor) q = q.gt('updated_at', cursor);
                return q.order('updated_at').order('id').range(from, to);
              }, 200),
            ]);
            const failed = [profile, measurements, exercises, programs, workoutIds, changedWorkouts].find((r) => r.error);
            if (failed) {
              console.warn('[sync] pull failed:', failed.error?.message);
              return;
            }
            // Something may have been queued while we were pulling; keep local data in that case.
            if (get().outbox.length > 0 || get().userId !== userId) return;
            const merged = mergeWorkouts(
              get().workouts,
              changedWorkouts.data.map(mapWorkout),
              new Set(workoutIds.data.map((w) => w.id)),
            );
            const now = new Date().toISOString();
            set({
              profile: (profile.data as Profile | null) ?? get().profile,
              measurements: measurements.data.map((m) => ({
                ...m,
                weight_kg: num(m.weight_kg),
                height_cm: num(m.height_cm),
              })) as Measurement[],
              exercises: exercises.data as Exercise[],
              programs: programs.data.map(mapProgram),
              workouts: merged.workouts,
              // A workout the server has but this device missed means the incremental pull lost something:
              // drop the cursor so the next sync re-reads the whole history.
              workoutsCursor: merged.complete ? nextCursor(cursor, changedWorkouts.data.map((w) => w.updated_at as string)) : null,
              lastFullPullAt: full && merged.complete ? now : get().lastFullPullAt,
              lastSyncAt: now,
            });
            // The plan library is optional: if its table isn't there yet (migration 0010), keep what we have.
            const templates = await supabase.from('plan_templates').select('*').order('sort');
            // empty or missing (migration not run): keep showing the plans built into the app
            if (!templates.error && templates.data?.length) set({ templates: templates.data as PlanTemplate[] });
          } catch (e) {
            console.warn('[sync] error', e);
          } finally {
            set({ syncing: false });
          }
        },

        setProfile: (p) => set({ profile: p }),

        updateProfile: (patch) => {
          const p = get().profile;
          if (!p) return;
          set({ profile: { ...p, ...patch } });
          enqueue({ kind: 'update', table: 'profiles', match: { id: p.id }, patch });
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
          const ops: OpInput[] = [{ kind: 'upsert', table: 'body_measurements', rows: [{ ...m }] }];
          if (height_cm != null && get().profile) {
            set((s) => ({ profile: s.profile && { ...s.profile, height_cm } }));
            ops.push({ kind: 'update', table: 'profiles', match: { id: uid() }, patch: { height_cm } });
          }
          enqueue(...ops);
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
          enqueue({ kind: 'upsert', table: 'exercises', rows: [{ ...e }] });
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
            { kind: 'upsert', table: 'programs', rows: [rows.program] },
            { kind: 'delete', table: 'program_exercises', column: 'program_id', value: p.id },
            { kind: 'upsert', table: 'program_exercises', rows: rows.exercises },
            { kind: 'upsert', table: 'program_sets', rows: rows.sets, onConflict: 'program_exercise_id,set_index' },
          );
        },

        addPlanTemplate: (t) => {
          // Template exercises are named by their English name; prefer the global exercise of that name.
          const byName = new Map<string, Exercise>();
          for (const e of get().exercises) if (!e.is_custom || !byName.has(e.name_en)) byName.set(e.name_en, e);
          const programs: Program[] = t.days.map((day) => ({
            id: newId(),
            nickname: `${t.short_he} · ${day.name}`.slice(0, 40),
            notes: null,
            updated_at: new Date().toISOString(),
            exercises: day.exercises
              .map((te) => ({ te, ex: byName.get(te.ex) }))
              .filter((x): x is { te: typeof x.te; ex: Exercise } => !!x.ex)
              .map(({ te, ex }, i) => {
                const cardio = isCardio(ex);
                return {
                  id: newId(),
                  exercise_id: ex.id,
                  order_index: i,
                  sets: te.sets,
                  reps_min: te.reps_min,
                  reps_max: te.reps_max,
                  weight_kg: null,
                  rest_seconds: te.rest,
                  // a single cardio segment needs no rest timer; intervals and strength sets do
                  timer_enabled: !cardio || te.sets > 1,
                  youtube_url: null,
                  notes: null,
                  duration_sec: cardio ? (te.duration_sec ?? null) : null,
                  distance_m: cardio ? (te.distance_m ?? null) : null,
                  set_details: [],
                };
              }),
          }));
          // saveProgram puts each one on top, so save the last day first to keep the plan's day order.
          for (const p of [...programs].reverse()) get().saveProgram(p);
          return programs.length;
        },

        deleteProgram: (id) => {
          set((s) => ({ programs: s.programs.filter((p) => p.id !== id) }));
          enqueue({ kind: 'delete', table: 'programs', column: 'id', value: id });
        },

        addWorkout: (w) => {
          set((s) => ({ workouts: [w, ...s.workouts] }));
          const rows = workoutRows(w, uid());
          enqueue(
            { kind: 'upsert', table: 'workouts', rows: [rows.workout] },
            { kind: 'upsert', table: 'workout_sets', rows: rows.sets },
          );
        },

        updateWorkoutNote: (id, note) => {
          set((s) => ({ workouts: s.workouts.map((w) => (w.id === id ? { ...w, note } : w)) }));
          enqueue({ kind: 'update', table: 'workouts', match: { id }, patch: { note } });
        },

        updateWorkoutSetNote: (workoutId, setId, note) => {
          set((s) => ({
            workouts: s.workouts.map((w) =>
              w.id === workoutId ? { ...w, sets: w.sets.map((x) => (x.id === setId ? { ...x, note } : x)) } : w,
            ),
          }));
          enqueue({ kind: 'update', table: 'workout_sets', match: { id: setId }, patch: { note } });
        },

        deleteWorkout: (id) => {
          set((s) => ({ workouts: s.workouts.filter((w) => w.id !== id) }));
          enqueue({ kind: 'delete', table: 'workouts', column: 'id', value: id });
        },
      };
    },
    {
      name: 'plato-data',
      version: 1,
      storage: persistStorage('raccoonreps-data'),
      partialize: ({ syncing: _s, ...rest }) => rest,
    },
  ),
);
