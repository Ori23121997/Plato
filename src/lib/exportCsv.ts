import type { DistanceUnit, LengthUnit, Units } from '../stores/settings';
import type { he } from '../strings/he';
import type { Measurement, Workout } from '../types/models';
import { displayDistance, displayLength, displayWeight } from './units';

type Cols = (typeof he)['exportData']['columns'];
type Cell = string | number | null | undefined;

/** One CSV field: quoted when it holds a comma, quote or line break (RFC 4180). */
export function csvCell(v: Cell): string {
  const s = v == null ? '' : String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Rows → CSV text. Starts with a BOM so Excel reads Hebrew as UTF-8. */
export function toCsv(rows: Cell[][]): string {
  return '﻿' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

/** The phone's local calendar day as YYYY-MM-DD (sorts and opens cleanly everywhere), matching History. */
const day = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Workouts → one row per set, oldest first, weights in the user's unit. */
export function workoutsCsv(
  workouts: Workout[],
  units: Units,
  c: Cols,
  unitLabel: string,
  distanceUnit: DistanceUnit = 'km',
  distanceLabel = 'km',
): string {
  const header = [
    c.date,
    c.workout,
    c.duration,
    c.exercise,
    c.set,
    c.reps,
    `${c.weight} (${unitLabel})`,
    c.time,
    `${c.distance} (${distanceLabel})`,
    c.done,
    c.note,
  ];
  const rows: Cell[][] = [header];
  const sorted = [...workouts].sort((a, b) => Date.parse(a.started_at) - Date.parse(b.started_at));
  for (const w of sorted) {
    const sets = [...w.sets].sort((a, b) => a.exercise_order - b.exercise_order || a.set_index - b.set_index);
    for (const s of sets) {
      rows.push([
        day(w.started_at),
        w.program_name_snapshot,
        Math.round(w.duration_sec / 60),
        s.exercise_name_snapshot,
        s.set_index + 1,
        s.reps,
        s.weight_kg == null ? null : displayWeight(s.weight_kg, units),
        s.duration_sec == null ? null : Math.round((s.duration_sec / 60) * 10) / 10,
        s.distance_m == null ? null : displayDistance(s.distance_m, distanceUnit),
        s.completed ? c.yes : c.no,
        s.note,
      ]);
    }
  }
  return toCsv(rows);
}

/** Body measurements → date, weight, height (oldest first). */
export function measurementsCsv(
  list: Measurement[],
  units: Units,
  lengthUnit: LengthUnit,
  c: Cols,
  weightUnit: string,
  heightUnit: string,
): string {
  const rows: Cell[][] = [[c.date, `${c.weight} (${weightUnit})`, `${c.height} (${heightUnit})`]];
  const sorted = [...list].sort((a, b) => Date.parse(a.measured_at) - Date.parse(b.measured_at));
  for (const m of sorted) {
    rows.push([
      day(m.measured_at),
      m.weight_kg == null ? null : displayWeight(m.weight_kg, units),
      m.height_cm == null ? null : displayLength(m.height_cm, lengthUnit),
    ]);
  }
  return toCsv(rows);
}
