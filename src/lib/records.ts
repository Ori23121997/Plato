import type { Muscle, Workout, WorkoutSet } from '../types/models';

/** A cardio segment has time or distance instead of reps and weight. */
export const isCardioSet = (s: WorkoutSet) => s.duration_sec != null || s.distance_m != null;

/** The same exercise across workouts: by id, or by name for exercises without one. */
const exerciseKey = (s: WorkoutSet) => s.exercise_id ?? `name:${s.exercise_name_snapshot}`;

export type RecordKind = 'weight' | 'reps' | 'distance' | 'duration';

export interface WorkoutRecord {
  exerciseName: string;
  kind: RecordKind;
  /** weight: heaviest set; reps: that set's reps (also given for weight records). */
  weight_kg?: number;
  reps?: number;
  /** distance: longest segment, meters. duration: longest segment, seconds. */
  distance_m?: number;
  duration_sec?: number;
  /** How much better than before, relative (0.1 = 10%), to show the biggest ones first. */
  gain: number;
}

interface Best {
  cardio: boolean;
  weight: number;
  repsAtWeight: number;
  distance: number;
  duration: number;
}

function bestOf(sets: WorkoutSet[]): Best | null {
  const done = sets.filter((s) => s.completed);
  if (!done.length) return null;
  const b: Best = { cardio: done.some(isCardioSet), weight: 0, repsAtWeight: 0, distance: 0, duration: 0 };
  for (const s of done) {
    if (isCardioSet(s)) {
      b.distance = Math.max(b.distance, s.distance_m ?? 0);
      b.duration = Math.max(b.duration, s.duration_sec ?? 0);
      continue;
    }
    const w = s.weight_kg ?? 0;
    const r = s.reps ?? 0;
    if (r <= 0) continue;
    if (w > b.weight) {
      b.weight = w;
      b.repsAtWeight = r;
    } else if (w === b.weight) b.repsAtWeight = Math.max(b.repsAtWeight, r);
  }
  return b;
}

function groupByExercise(sets: WorkoutSet[]): Map<string, WorkoutSet[]> {
  const m = new Map<string, WorkoutSet[]>();
  for (const s of [...sets].sort((a, b) => a.exercise_order - b.exercise_order || a.set_index - b.set_index)) {
    const k = exerciseKey(s);
    const list = m.get(k);
    if (list) list.push(s);
    else m.set(k, [s]);
  }
  return m;
}

const rel = (now: number, before: number) => (now - before) / Math.max(before, 1);

/**
 * Personal records set in `w`, compared with every workout in `history` that started before it.
 * An exercise done for the first time is not a record. At most `limit`, biggest gains first.
 */
export function workoutRecords(w: Workout, history: Workout[], limit = 3): WorkoutRecord[] {
  const start = new Date(w.started_at).getTime();
  const earlier = history.filter((h) => h.id !== w.id && new Date(h.started_at).getTime() < start);
  const before = groupByExercise(earlier.flatMap((h) => h.sets));

  const out: WorkoutRecord[] = [];
  for (const [k, sets] of groupByExercise(w.sets)) {
    const now = bestOf(sets);
    const prev = bestOf(before.get(k) ?? []);
    if (!now || !prev) continue;
    const exerciseName = sets[0].exercise_name_snapshot;
    if (now.cardio) {
      if (now.distance > prev.distance && prev.distance > 0)
        out.push({ exerciseName, kind: 'distance', distance_m: now.distance, gain: rel(now.distance, prev.distance) });
      else if (now.duration > prev.duration && prev.duration > 0)
        out.push({ exerciseName, kind: 'duration', duration_sec: now.duration, gain: rel(now.duration, prev.duration) });
    } else if (now.repsAtWeight > 0) {
      if (now.weight > prev.weight)
        out.push({ exerciseName, kind: 'weight', weight_kg: now.weight, reps: now.repsAtWeight, gain: rel(now.weight, prev.weight) });
      else if (now.weight === prev.weight && now.repsAtWeight > prev.repsAtWeight)
        out.push({ exerciseName, kind: 'reps', weight_kg: now.weight, reps: now.repsAtWeight, gain: rel(now.repsAtWeight, prev.repsAtWeight) });
    }
  }
  return out.sort((a, b) => b.gain - a.gain).slice(0, limit);
}

export interface ExerciseHighlight {
  name: string;
  cardio: boolean;
  /** completed sets / segments */
  sets: number;
  /** strength: the heaviest set */
  weight_kg: number;
  reps: number;
  /** cardio: totals of the completed segments */
  distance_m: number;
  duration_sec: number;
}

/** The exercises of a workout in order, each with its best set (or cardio totals). Skips exercises with nothing done. */
export function workoutHighlights(w: Workout): ExerciseHighlight[] {
  const out: ExerciseHighlight[] = [];
  for (const sets of groupByExercise(w.sets).values()) {
    const done = sets.filter((s) => s.completed);
    const b = bestOf(done);
    if (!b) continue;
    out.push({
      name: sets[0].exercise_name_snapshot,
      cardio: b.cardio,
      sets: done.length,
      weight_kg: b.weight,
      reps: b.repsAtWeight,
      distance_m: done.reduce((t, s) => t + (s.distance_m ?? 0), 0),
      duration_sec: done.reduce((t, s) => t + (s.duration_sec ?? 0), 0),
    });
  }
  return out;
}

export interface RouteStop {
  muscle: Muscle;
  /** the stop's main exercise: one with a record, else the heaviest (or longest, for cardio) */
  exercise: ExerciseHighlight;
  record: boolean;
}

/**
 * The workout as a route of muscle groups, in the order they were trained (chest → legs → arms).
 * Back-to-back exercises of the same group are one stop. Exercises whose group is unknown
 * (a deleted custom exercise) are skipped.
 */
export function workoutRoute(w: Workout, muscleOf: (exerciseId: string) => Muscle | undefined, records: WorkoutRecord[] = []): RouteStop[] {
  const recordNames = new Set(records.map((r) => r.exerciseName));
  const better = (a: ExerciseHighlight, b: ExerciseHighlight) =>
    a.cardio ? a.distance_m > b.distance_m || (a.distance_m === b.distance_m && a.duration_sec > b.duration_sec) : a.weight_kg > b.weight_kg;
  const stops: RouteStop[] = [];
  // by position in the workout, so an exercise done again later is a later stop
  const byOrder = new Map<number, WorkoutSet[]>();
  for (const s of [...w.sets].sort((a, b) => a.exercise_order - b.exercise_order || a.set_index - b.set_index)) {
    byOrder.set(s.exercise_order, [...(byOrder.get(s.exercise_order) ?? []), s]);
  }
  for (const sets of byOrder.values()) {
    const id = sets[0].exercise_id;
    const muscle = id ? muscleOf(id) : undefined;
    const h = workoutHighlights({ ...w, sets }).at(0);
    if (!muscle || !h) continue;
    const record = recordNames.has(h.name);
    const last = stops.at(-1);
    if (last && last.muscle === muscle) {
      if ((record && !last.record) || (record === last.record && better(h, last.exercise))) {
        last.exercise = h;
        last.record = record;
      }
    } else stops.push({ muscle, exercise: h, record });
  }
  return stops;
}
