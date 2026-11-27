// The ready-made plans (migration 0010) name exercises by their English name. A typo would silently
// drop that exercise when a user adds the plan, so check every name against the exercise list.
import builtin from '../../data/builtinPlans.json';
import { COVERS } from '../../components/planCoverSvg';
import type { PlanTemplate } from '../../types/models';

const BUILTIN_PLANS = builtin as PlanTemplate[];

declare const require:(module: string) => { readFileSync: (path: string, encoding: string) => string };
declare const __dirname: string;

const read = (f: string) => require('fs').readFileSync(`${__dirname}/../../../supabase/${f}`, 'utf8');
const seed = read('seed.sql');
const sql = read('migrations/0010_plan_templates.sql');

const exercises = new Map(
  [...seed.matchAll(/^\s*\('(?:[^']|'')+',\s*'([^']+)',\s*'([a-z_]+)'/gm)].map((m) => [m[1], m[2]] as const),
);

// ('id', 'level', sort, 'name', 'short', 'description', days_per_week,\n   '[…]'::jsonb, '{goal,…}', 'cover')
const plans = [
  ...sql.matchAll(
    /^\s*\('([^']+)', '([a-z]+)', (\d+), '((?:[^']|'')+)', '((?:[^']|'')+)', '(?:[^']|'')+', (\d+),\s*'((?:[^']|'')+)'::jsonb, '\{([a-z,]*)\}', '([a-z]+)'\)/gm,
  ),
].map((m) => ({
  id: m[1],
  level: m[2],
  short: m[5].replace(/''/g, "'"),
  perWeek: Number(m[6]),
  goals: m[8].split(','),
  cover: m[9],
  days: JSON.parse(m[7].replace(/''/g, "'")) as {
    name: string;
    exercises: { ex: string; sets: number; reps_min: number; reps_max: number; rest: number; duration_sec?: number }[];
  }[],
}));

test('there are 15 plans, 5 per level', () => {
  expect(plans).toHaveLength(15);
  for (const level of ['beginner', 'intermediate', 'advanced']) expect(plans.filter((p) => p.level === level)).toHaveLength(5);
});

test('every exercise in every plan exists', () => {
  const missing = plans.flatMap((p) => p.days.flatMap((d) => d.exercises.filter((e) => !exercises.has(e.ex)).map((e) => `${p.id}: ${e.ex}`)));
  expect(missing).toEqual([]);
});

test('cardio exercises have a time target; strength ones have sensible reps', () => {
  for (const p of plans)
    for (const d of p.days)
      for (const e of d.exercises) {
        expect(e.sets).toBeGreaterThanOrEqual(1);
        expect(e.rest).toBeGreaterThan(0);
        if (exercises.get(e.ex) === 'cardio') expect(e.duration_sec).toBeGreaterThan(0);
        else expect(e.reps_min).toBeLessThanOrEqual(e.reps_max);
      }
});

test('copied program names fit the 40-character limit', () => {
  const long = plans.flatMap((p) => p.days.map((d) => `${p.short} · ${d.name}`)).filter((n) => n.length > 40);
  expect(long).toEqual([]);
});

test('every plan has a known purpose and a picture the app can draw', () => {
  const goals = ['muscle', 'cut', 'strength'];
  for (const p of plans) {
    expect(p.goals.length).toBeGreaterThan(0);
    for (const g of p.goals) expect(goals).toContain(g);
    expect(COVERS).toContain(p.cover);
  }
});

test('the plans built into the app match the server copy (run `npm run plans` after editing)', () => {
  expect(BUILTIN_PLANS.map((b) => ({ id: b.id, level: b.level, short: b.short_he, perWeek: b.days_per_week, goals: b.goals, cover: b.cover, days: b.days }))).toEqual(
    plans.map((p) => ({ id: p.id, level: p.level, short: p.short, perWeek: p.perWeek, goals: p.goals, cover: p.cover, days: p.days })),
  );
});

test('no plan has two days with the same name', () => {
  for (const p of plans) expect(new Set(p.days.map((d) => d.name)).size).toBe(p.days.length);
});
