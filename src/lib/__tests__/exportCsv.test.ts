import { he } from '../../strings/he';
import type { Workout } from '../../types/models';
import { csvCell, measurementsCsv, workoutsCsv } from '../exportCsv';

const c = he.exportData.columns;

const workout: Workout = {
  id: 'w1',
  program_id: 'p1',
  program_name_snapshot: 'Push, A',
  started_at: '2026-11-20T08:00:00.000Z',
  finished_at: '2026-11-20T09:00:00.000Z',
  duration_sec: 3600,
  note: null,
  sets: [
    { id: 's2', exercise_id: 'e1', exercise_name_snapshot: 'לחיצת חזה', exercise_order: 0, set_index: 1, reps: 8, weight_kg: 60, completed: false, note: null },
    { id: 's1', exercise_id: 'e1', exercise_name_snapshot: 'לחיצת חזה', exercise_order: 0, set_index: 0, reps: 10, weight_kg: 60, completed: true, note: 'קל "מדי"' },
  ],
};

test('quotes cells that hold commas, quotes or line breaks', () => {
  expect(csvCell('plain')).toBe('plain');
  expect(csvCell('a,b')).toBe('"a,b"');
  expect(csvCell('say "hi"')).toBe('"say ""hi"""');
  expect(csvCell(null)).toBe('');
});

test('one row per set, in order, with a BOM for Excel', () => {
  const csv = workoutsCsv([workout], 'metric', c, 'ק"ג');
  expect(csv.startsWith('﻿')).toBe(true);
  const lines = csv.slice(1).trim().split('\r\n');
  expect(lines).toHaveLength(3);
  expect(lines[1]).toBe(`2026-11-20,"Push, A",60,לחיצת חזה,1,10,60,,,${c.yes},"קל ""מדי"""`);
  expect(lines[2]).toBe(`2026-11-20,"Push, A",60,לחיצת חזה,2,8,60,,,${c.no},`);
});

test('weights follow the chosen units', () => {
  const lines = workoutsCsv([workout], 'imperial', c, 'lb').trim().split('\r\n');
  expect(lines[1]).toBe(`2026-11-20,"Push, A",60,לחיצת חזה,1,10,132.3,,,${c.yes},"קל ""מדי"""`);
  expect(lines[0]).toContain(`${c.weight} (lb)`);
});

test('measurements export: weight and height in the chosen units', () => {
  const csv = measurementsCsv(
    [{ id: 'm1', user_id: 'u', weight_kg: 80, height_cm: 178, measured_at: '2026-11-01T10:00:00.000Z' }],
    'imperial',
    'in',
    c,
    'lb',
    'in',
  );
  expect(csv.trim().split('\r\n')[1]).toBe('2026-11-01,176.4,70.1');
});

test('cardio segments fill time (minutes) and distance, not reps and weight', () => {
  const run: Workout = {
    ...workout,
    sets: [
      { id: 'r1', exercise_id: 'e2', exercise_name_snapshot: 'run', exercise_order: 0, set_index: 0, reps: null, weight_kg: null, duration_sec: 1530, distance_m: 5000, completed: true, note: null },
    ],
  };
  const lines = workoutsCsv([run], 'metric', c, 'kg', 'mi', 'mi').trim().split('\r\n');
  expect(lines[0]).toContain(`${c.distance} (mi)`);
  expect(lines[1]).toBe(`2026-11-20,"Push, A",60,run,1,,,25.5,3.11,${c.yes},`);
});
