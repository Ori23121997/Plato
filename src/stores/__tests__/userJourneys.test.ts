// Mock users, offline: every ready-made plan is added, a workout from it is logged twice (the second
// one heavier / longer), and we check the programs, the queued server writes and the personal records.
// The network is mocked away, so this needs no test accounts and touches no server.
/* global jest */
import builtin from '../../data/builtinPlans.json';
import { workoutRecords } from '../../lib/records';
import type { Exercise, PlanTemplate, Program, Workout } from '../../types/models';
import { useActiveWorkout } from '../activeWorkout';
import { useData } from '../data';

jest.mock('../../lib/supabase', () => ({ supabase: {} }));
// "offline": nothing is sent, so every write stays in the outbox where the test can read it
jest.mock('../../lib/sync/outbox', () => ({ flushOutbox: jest.fn(async () => ({ done: [], rejected: [], offline: true })) }));

declare const require: (module: string) => { readFileSync: (path: string, encoding: string) => string };
declare const __dirname: string;

const PLANS = builtin as PlanTemplate[];

// the global exercise list, as seed.sql creates it
const seed = require('fs').readFileSync(`${__dirname}/../../../supabase/seed.sql`, 'utf8');
const EXERCISES: Exercise[] = [...seed.matchAll(/^\s*\('((?:[^']|'')+)',\s*'([^']+)',\s*'([a-z_]+)'/gm)].map((m, i) => ({
  id: `ex-${i}`,
  name_he: m[1],
  name_en: m[2],
  muscle_group: m[3] as Exercise['muscle_group'],
  equipment: null,
  default_youtube_url: null,
  is_custom: false,
  owner_id: null,
}));

const data = () => useData.getState();
const live = () => useActiveWorkout.getState();

beforeEach(() => {
  live().clear();
  data().reset();
  data().bindUser('user-1');
  useData.setState({ exercises: EXERCISES });
});

/** Starts `program`, completes every set (strength: `weight` kg × top reps; cardio: the planned time, `meters`), saves it. */
function logWorkout(program: Program, weight: number, meters: number, startedAt: string): Workout {
  live().start(program, data().exercises, data().workouts);
  for (const e of live().session!.exercises)
    for (const s of e.sets) {
      live().updateSet(e.key, s.id, e.cardio ? { duration_sec: s.duration_sec ?? 1200, distance_m: meters } : { weight_kg: weight, reps: s.reps ?? 8 });
      live().toggleSet(e.key, s.id);
    }
  const w = { ...live().buildWorkout('test')!, started_at: startedAt };
  data().addWorkout(w);
  live().clear();
  return w;
}

describe.each(PLANS.map((p) => [p.id, p] as const))('%s', (_, plan) => {
  test('adds one program per day, keeping every exercise and the day order', () => {
    expect(data().addPlanTemplate(plan)).toBe(plan.days.length);
    const programs = data().programs;
    expect(programs.map((p) => p.nickname)).toEqual(plan.days.map((d) => `${plan.short_he} · ${d.name}`.slice(0, 40)));
    programs.forEach((p, i) => {
      const day = plan.days[i];
      expect(p.exercises).toHaveLength(day.exercises.length);
      p.exercises.forEach((pe, j) => {
        expect(pe.sets).toBe(day.exercises[j].sets);
        const ex = EXERCISES.find((e) => e.id === pe.exercise_id)!;
        if (ex.muscle_group === 'cardio') expect(pe.duration_sec).toBe(day.exercises[j].duration_sec);
      });
    });
    // each program: upsert + replace its exercise list + its sets
    expect(data().outbox.filter((o) => o.table === 'programs' && o.kind === 'upsert')).toHaveLength(plan.days.length);
  });

  test('a workout from it is logged and queued, and a better second one shows records', () => {
    data().addPlanTemplate(plan);
    const program = data().programs[0];
    const first = logWorkout(program, 40, 3000, '2026-11-01T10:00:00.000Z');
    const second = logWorkout(program, 45, 4000, '2026-11-03T10:00:00.000Z');

    expect(data().workouts.map((w) => w.id)).toEqual([second.id, first.id]);
    for (const w of [first, second]) {
      expect(w.sets.length).toBeGreaterThan(0);
      expect(w.sets.every((s) => s.completed)).toBe(true);
      expect(data().outbox.some((o) => o.kind === 'upsert' && o.table === 'workouts' && o.rows[0].id === w.id)).toBe(true);
    }

    expect(workoutRecords(first, data().workouts)).toEqual([]);
    const records = workoutRecords(second, data().workouts);
    expect(records.length).toBeGreaterThan(0);
    const hasStrength = second.sets.some((s) => s.weight_kg != null);
    if (hasStrength) expect(records.some((r) => r.kind === 'weight' && r.weight_kg === 45)).toBe(true);
    else expect(records.some((r) => r.kind === 'distance' && r.distance_m === 4000)).toBe(true);
  });
});

test('adding the same plan twice keeps both copies (the app asks first)', () => {
  const plan = PLANS.find((p) => p.id === 'advanced-ppl-6')!;
  data().addPlanTemplate(plan);
  data().addPlanTemplate(plan);
  expect(data().programs).toHaveLength(plan.days.length * 2);
  expect(new Set(data().programs.map((p) => p.id)).size).toBe(plan.days.length * 2);
});

test('runner: the running day of the strength + running plan logs time and distance, not reps', () => {
  const plan = PLANS.find((p) => p.cover === 'run')!;
  data().addPlanTemplate(plan);
  const runDay = data().programs.find((p) => p.exercises.some((pe) => EXERCISES.find((e) => e.id === pe.exercise_id)?.muscle_group === 'cardio'))!;
  const w = logWorkout(runDay, 0, 5000, '2026-11-05T07:00:00.000Z');
  const cardio = w.sets.filter((s) => s.distance_m != null);
  expect(cardio.length).toBeGreaterThan(0);
  expect(cardio.every((s) => s.reps == null && s.weight_kg == null && (s.duration_sec ?? 0) > 0)).toBe(true);
  // cardio columns are sent only for cardio rows (so strength sets still sync on a DB without 0008)
  const op = data().outbox.find((o) => o.kind === 'upsert' && o.table === 'workout_sets');
  const rows = op && op.kind === 'upsert' ? op.rows : [];
  expect(rows.filter((r) => 'distance_m' in r)).toHaveLength(cardio.length);
});
