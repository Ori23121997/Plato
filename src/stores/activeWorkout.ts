import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { newId } from '../lib/id';
import { cancelNotification, scheduleRestDone } from '../lib/notifications';
import { unitsHelpers } from '../lib/useUnits';
import { he } from '../strings/he';
import { formatClock } from '../lib/units';
import { isCardio, type Exercise, type Program, type Workout } from '../types/models';
import { useSettings } from './settings';
import { persistStorage } from './storage';

export interface LiveSet {
  id: string;
  target: string; // e.g. "8–12 × 60 ק"ג"
  reps: number | null;
  weight_kg: number | null;
  /** Cardio: time and distance of this segment (prefilled from the plan or last time, editable). */
  duration_sec?: number | null;
  distance_m?: number | null;
  completed: boolean;
  note: string | null;
  planNote: string | null;
  /** Added during the workout (not from the plan): the only sets whose reps/weight can be edited. */
  extra?: boolean;
}

export interface LiveExercise {
  key: string;
  exercise_id: string;
  name: string;
  /** Logged as time + distance instead of reps × weight. */
  cardio?: boolean;
  youtube_url: string | null;
  rest_seconds: number;
  timer_enabled: boolean;
  notes: string | null;
  last: string | null; // "last time" summary
  sets: LiveSet[];
}

export interface LiveSession {
  id: string;
  program_id: string | null;
  program_name: string;
  started_at: string;
  exercises: LiveExercise[];
}

export interface RestTimer {
  endsAt: number; // epoch ms
  total: number; // seconds
  notificationId: string | null;
}

interface ActiveWorkoutState {
  session: LiveSession | null;
  rest: RestTimer | null;
  start: (program: Program, exercises: Exercise[], history: Workout[]) => void;
  updateSet: (exKey: string, setId: string, patch: Partial<LiveSet>) => void;
  toggleSet: (exKey: string, setId: string) => void;
  addSet: (exKey: string) => void;
  removeSet: (exKey: string, setId: string) => void;
  startRest: (seconds: number) => Promise<void>;
  addRestTime: (seconds: number) => Promise<void>;
  skipRest: () => void;
  buildWorkout: (note: string | null) => Workout | null;
  clear: () => void;
}

// Weights shown in the plan text follow the units setting at the moment the workout starts.
const fmtKg = (w: number | null) => (w == null ? '' : ` × ${unitsHelpers(useSettings.getState().units).wText(w)}`);
const units = () => {
  const s = useSettings.getState();
  return unitsHelpers(s.units, s.lengthUnit, s.distanceUnit);
};
/** "30:00 · 5 ק"מ" (either part may be missing). */
export const fmtCardio = (sec: number | null | undefined, m: number | null | undefined) =>
  [sec ? formatClock(sec) : null, m ? units().dText(m) : null].filter(Boolean).join(' · ');
const fmtReps = (min: number | null, max: number | null) =>
  min == null && max == null ? '' : min === max || max == null ? `${min}` : `${min}–${max}`;

/** "Last time" summary for an exercise from the most recent workout that included it. */
function lastTimeSummary(
  exerciseId: string,
  history: Workout[],
  cardio: boolean,
): { text: string; weight: number | null; duration: number | null; distance: number | null } | null {
  for (const w of history) {
    const sets = w.sets.filter((s) => s.exercise_id === exerciseId && s.completed);
    if (sets.length && cardio) {
      const time = sets.reduce((t, s) => t + (s.duration_sec ?? 0), 0);
      const dist = sets.reduce((t, s) => t + (s.distance_m ?? 0), 0);
      return {
        text: [he.count.segments(sets.length), fmtCardio(time, dist)].filter(Boolean).join(', '),
        weight: null,
        duration: sets[0].duration_sec ?? null,
        distance: sets[0].distance_m ?? null,
      };
    }
    if (sets.length) {
      const top = sets.reduce((a, b) => ((b.weight_kg ?? 0) > (a.weight_kg ?? 0) ? b : a));
      return {
        text: he.workout.lastTimeSummary(he.count.sets(sets.length), `${top.reps ?? '-'}${fmtKg(top.weight_kg)}`),
        weight: top.weight_kg,
        duration: null,
        distance: null,
      };
    }
  }
  return null;
}

const mapEx = (s: ActiveWorkoutState, exKey: string, fn: (e: LiveExercise) => LiveExercise) =>
  s.session ? { session: { ...s.session, exercises: s.session.exercises.map((e) => (e.key === exKey ? fn(e) : e)) } } : {};

export const useActiveWorkout = create<ActiveWorkoutState>()(
  persist(
    (set, get) => ({
      session: null,
      rest: null,

      start: (program, exercises, history) => {
        const byId = new Map(exercises.map((e) => [e.id, e]));
        void cancelNotification(get().rest?.notificationId); // a replaced workout's timer must not fire
        set({
          rest: null,
          session: {
            id: newId(),
            program_id: program.id,
            program_name: program.nickname,
            started_at: new Date().toISOString(),
            exercises: program.exercises.map((pe) => {
              const ex = byId.get(pe.exercise_id);
              const cardio = isCardio(ex);
              const last = lastTimeSummary(pe.exercise_id, history, cardio);
              return {
                key: newId(),
                exercise_id: pe.exercise_id,
                name: ex?.name_he ?? '—',
                cardio,
                youtube_url: pe.youtube_url || ex?.default_youtube_url || null,
                rest_seconds: pe.rest_seconds,
                timer_enabled: pe.timer_enabled,
                notes: pe.notes,
                last: last?.text ?? null,
                sets: Array.from({ length: pe.sets }, (_, i) => {
                  if (cardio) {
                    const duration = pe.duration_sec ?? last?.duration ?? null;
                    const distance = pe.distance_m ?? last?.distance ?? null;
                    return {
                      id: newId(),
                      target: fmtCardio(pe.duration_sec, pe.distance_m),
                      reps: null,
                      weight_kg: null,
                      duration_sec: duration,
                      distance_m: distance,
                      completed: false,
                      note: null,
                      planNote: null,
                    };
                  }
                  const d = pe.set_details.find((x) => x.set_index === i);
                  const min = d?.reps_min ?? pe.reps_min;
                  const max = d?.reps_max ?? pe.reps_max;
                  const weight = d?.weight_kg ?? pe.weight_kg ?? last?.weight ?? null;
                  return {
                    id: newId(),
                    target: `${fmtReps(min, max)}${fmtKg(d?.weight_kg ?? pe.weight_kg)}`,
                    reps: max,
                    weight_kg: weight,
                    completed: false,
                    note: null,
                    planNote: d?.note ?? null,
                  };
                }),
              };
            }),
          },
        });
      },

      updateSet: (exKey, setId, patch) =>
        set((s) => mapEx(s, exKey, (e) => ({ ...e, sets: e.sets.map((x) => (x.id === setId ? { ...x, ...patch } : x)) }))),

      toggleSet: (exKey, setId) => {
        const ex = get().session?.exercises.find((e) => e.key === exKey);
        const target = ex?.sets.find((x) => x.id === setId);
        if (!ex || !target) return;
        const completing = !target.completed;
        get().updateSet(exKey, setId, { completed: completing });
        if (completing && ex.timer_enabled && ex.rest_seconds > 0) void get().startRest(ex.rest_seconds);
      },

      addSet: (exKey) =>
        set((s) =>
          mapEx(s, exKey, (e) => {
            const prev = e.sets[e.sets.length - 1];
            return {
              ...e,
              sets: [
                ...e.sets,
                {
                  id: newId(),
                  target: '',
                  reps: prev?.reps ?? null,
                  weight_kg: prev?.weight_kg ?? null,
                  duration_sec: prev?.duration_sec ?? null,
                  distance_m: prev?.distance_m ?? null,
                  completed: false,
                  note: null,
                  planNote: null,
                  extra: true,
                },
              ],
            };
          }),
        ),

      removeSet: (exKey, setId) =>
        set((s) => mapEx(s, exKey, (e) => ({ ...e, sets: e.sets.filter((x) => x.id !== setId) }))),

      startRest: async (seconds) => {
        const previous = get().rest?.notificationId;
        const endsAt = Date.now() + seconds * 1000;
        set({ rest: { endsAt, total: seconds, notificationId: null } }); // show the timer immediately
        void cancelNotification(previous);
        const notificationId = await scheduleRestDone(seconds);
        // only attach if this is still the same timer
        if (get().rest?.endsAt === endsAt) set({ rest: { endsAt, total: seconds, notificationId } });
        else void cancelNotification(notificationId);
      },

      addRestTime: async (seconds) => {
        const r = get().rest;
        if (!r) return;
        const remaining = Math.max(0, Math.round((r.endsAt - Date.now()) / 1000)) + seconds;
        await get().startRest(remaining);
        set((s) => (s.rest ? { rest: { ...s.rest, total: r.total + seconds } } : {}));
      },

      skipRest: () => {
        void cancelNotification(get().rest?.notificationId);
        set({ rest: null });
      },

      buildWorkout: (note) => {
        const s = get().session;
        if (!s) return null;
        // If the phone's clock moved backwards mid-workout, "now" can be before the start; the server
        // rejects a negative duration (and the workout would be dropped), so never finish before the start.
        const startMs = new Date(s.started_at).getTime();
        const finishedMs = Math.max(Date.now(), startMs);
        return {
          id: s.id,
          program_id: s.program_id,
          program_name_snapshot: s.program_name,
          started_at: s.started_at,
          finished_at: new Date(finishedMs).toISOString(),
          duration_sec: Math.round((finishedMs - startMs) / 1000),
          note: note?.trim() || null,
          sets: s.exercises.flatMap((e, ei) =>
            e.sets.map((x, si) => ({
              id: x.id,
              exercise_id: e.exercise_id,
              exercise_name_snapshot: e.name,
              exercise_order: ei,
              set_index: si,
              reps: e.cardio ? null : x.reps,
              weight_kg: e.cardio ? null : x.weight_kg,
              duration_sec: e.cardio ? (x.duration_sec ?? null) : null,
              distance_m: e.cardio ? (x.distance_m ?? null) : null,
              completed: x.completed,
              note: x.note?.trim() || null,
            })),
          ),
        };
      },

      clear: () => {
        void cancelNotification(get().rest?.notificationId);
        set({ session: null, rest: null });
      },
    }),
    {
      name: 'plato-active-workout',
      storage: persistStorage('raccoonreps-active-workout'),
    },
  ),
);
