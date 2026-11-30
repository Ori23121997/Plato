import { workoutHighlights, workoutRecords, workoutRoute } from '../records';
import type { Workout, WorkoutSet } from '../../types/models';

let n = 0;
const set = (name: string, p: Partial<WorkoutSet> = {}): WorkoutSet => ({
  id: `s${++n}`,
  exercise_id: `ex-${name}`,
  exercise_name_snapshot: name,
  exercise_order: 0,
  set_index: n,
  reps: 5,
  weight_kg: 100,
  completed: true,
  note: null,
  ...p,
});
const workout = (day: number, sets: WorkoutSet[]): Workout => ({
  id: `w${day}`,
  program_id: null,
  program_name_snapshot: 'A',
  started_at: new Date(2026, 0, day).toISOString(),
  finished_at: new Date(2026, 0, day, 1).toISOString(),
  duration_sec: 3600,
  note: null,
  sets,
});

test('a first workout has no records', () => {
  const w = workout(1, [set('squat', { weight_kg: 140 })]);
  expect(workoutRecords(w, [w])).toEqual([]);
});

test('a heavier set than ever before is a record', () => {
  const old = workout(1, [set('squat', { weight_kg: 100 })]);
  const w = workout(2, [set('squat', { weight_kg: 105, reps: 3 }), set('squat', { weight_kg: 90, reps: 8 })]);
  expect(workoutRecords(w, [w, old])).toEqual([expect.objectContaining({ exerciseName: 'squat', kind: 'weight', weight_kg: 105, reps: 3 })]);
});

test('the same top weight for more reps is a record', () => {
  const old = workout(1, [set('bench', { weight_kg: 80, reps: 5 })]);
  const w = workout(2, [set('bench', { weight_kg: 80, reps: 7 })]);
  expect(workoutRecords(w, [old, w])).toEqual([expect.objectContaining({ kind: 'reps', weight_kg: 80, reps: 7 })]);
});

test('a matching or lighter workout is not a record', () => {
  const old = workout(1, [set('bench', { weight_kg: 80, reps: 5 })]);
  const w = workout(2, [set('bench', { weight_kg: 80, reps: 5 }), set('bench', { weight_kg: 70, reps: 12 })]);
  expect(workoutRecords(w, [old, w])).toEqual([]);
});

test('cardio: the longest segment is a record', () => {
  const run = { reps: null, weight_kg: null };
  const old = workout(1, [set('run', { ...run, distance_m: 5000, duration_sec: 1500 })]);
  const w = workout(2, [set('run', { ...run, distance_m: 6000, duration_sec: 1900 })]);
  expect(workoutRecords(w, [old, w])).toEqual([expect.objectContaining({ kind: 'distance', distance_m: 6000 })]);
});

test('only completed sets count, now and before', () => {
  const old = workout(1, [set('row', { weight_kg: 60 }), set('row', { weight_kg: 200, completed: false })]);
  const w = workout(2, [set('row', { weight_kg: 70 }), set('row', { weight_kg: 300, completed: false })]);
  expect(workoutRecords(w, [old, w])).toEqual([expect.objectContaining({ kind: 'weight', weight_kg: 70 })]);
});

test('later workouts do not count against an older one', () => {
  const w = workout(1, [set('squat', { weight_kg: 100 })]);
  const later = workout(3, [set('squat', { weight_kg: 150 })]);
  const earlier = workout(0, [set('squat', { weight_kg: 90 })]);
  expect(workoutRecords(w, [later, w, earlier])).toEqual([expect.objectContaining({ kind: 'weight', weight_kg: 100 })]);
});

test('at most 3 records, biggest gain first', () => {
  const names = ['a', 'b', 'c', 'd'];
  const old = workout(1, names.map((x, i) => set(x, { weight_kg: 100, exercise_order: i })));
  const w = workout(2, names.map((x, i) => set(x, { weight_kg: 101 + i * 10, exercise_order: i })));
  expect(workoutRecords(w, [old, w]).map((r) => r.exerciseName)).toEqual(['d', 'c', 'b']);
});

test('highlights: each exercise in order with its best set, skipping ones with nothing done', () => {
  const w = workout(1, [
    set('bench', { exercise_order: 1, weight_kg: 80, reps: 5 }),
    set('squat', { exercise_order: 0, weight_kg: 120, reps: 3 }),
    set('bench', { exercise_order: 1, weight_kg: 85, reps: 2 }),
    set('curl', { exercise_order: 2, completed: false }),
    set('run', { exercise_order: 3, reps: null, weight_kg: null, distance_m: 2000, duration_sec: 600 }),
    set('run', { exercise_order: 3, reps: null, weight_kg: null, distance_m: 1000, duration_sec: 300 }),
  ]);
  expect(workoutHighlights(w)).toEqual([
    expect.objectContaining({ name: 'squat', sets: 1, weight_kg: 120, reps: 3 }),
    expect.objectContaining({ name: 'bench', sets: 2, weight_kg: 85, reps: 2 }),
    expect.objectContaining({ name: 'run', cardio: true, sets: 2, distance_m: 3000, duration_sec: 900 }),
  ]);
});

describe('workoutRoute', () => {
  const groups: Record<string, 'chest' | 'legs' | 'arms' | 'cardio'> = {
    'ex-bench': 'chest',
    'ex-fly': 'chest',
    'ex-squat': 'legs',
    'ex-curl': 'arms',
    'ex-run': 'cardio',
  };
  const muscleOf = (id: string) => groups[id];

  test('muscle groups in the order trained, back-to-back exercises of one group merged', () => {
    const w = workout(5, [
      set('bench', { exercise_order: 0, weight_kg: 80 }),
      set('fly', { exercise_order: 1, weight_kg: 20 }),
      set('squat', { exercise_order: 2, weight_kg: 120 }),
      set('curl', { exercise_order: 3, weight_kg: 15 }),
      set('fly', { exercise_order: 4, weight_kg: 22 }),
    ]);
    const route = workoutRoute(w, muscleOf);
    expect(route.map((s) => s.muscle)).toEqual(['chest', 'legs', 'arms', 'chest']);
    expect(route[0].exercise.name).toBe('bench'); // the heavier of the two chest exercises
  });

  test('a stop shows its record exercise, even when another exercise there is heavier', () => {
    const w = workout(5, [set('bench', { exercise_order: 0, weight_kg: 80 }), set('fly', { exercise_order: 1, weight_kg: 25 })]);
    const route = workoutRoute(w, muscleOf, [{ exerciseName: 'fly', kind: 'weight', weight_kg: 25, reps: 5, gain: 0.1 }]);
    expect(route).toEqual([expect.objectContaining({ muscle: 'chest', record: true, exercise: expect.objectContaining({ name: 'fly' }) })]);
  });

  test('skips unknown exercises and ones with nothing done', () => {
    const w = workout(5, [
      set('mystery', { exercise_order: 0 }),
      set('squat', { exercise_order: 1, completed: false }),
      set('run', { exercise_order: 2, reps: null, weight_kg: null, distance_m: 5000, duration_sec: 1500 }),
    ]);
    expect(workoutRoute(w, muscleOf).map((s) => s.muscle)).toEqual(['cardio']);
  });
});
