import type { DistanceUnit, LengthUnit, Units } from '../stores/settings';

// Everything is stored in kg and cm. These helpers convert only for display and input.

export const KG_PER_LB = 0.45359237;
const CM_PER_IN = 2.54;

const round = (n: number, digits = 1) => {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
};

/** kg → the number shown to the user (kg, or lb for imperial), rounded to 0.1. */
export function displayWeight(kg: number, units: Units): number {
  return round(units === 'imperial' ? kg / KG_PER_LB : kg);
}

/** A number the user typed (kg or lb) → kg for storage. */
export function toKg(value: number, units: Units): number {
  // 2 decimals, the precision the database keeps, so the number shown doesn't change after a sync
  return units === 'imperial' ? round(value * KG_PER_LB, 2) : value;
}

/** Stepper increment for weights: 2.5 kg or 5 lb. */
export const weightStep = (units: Units) => (units === 'imperial' ? 5 : 2.5);

/** Allowed body-weight range in the user's unit (20–400 kg). */
export const bodyWeightRange = (units: Units): [number, number] => (units === 'imperial' ? [45, 880] : [20, 400]);

/** cm → the number shown: whole cm, or inches to 0.1 (`70.1`). */
export function displayLength(cm: number, unit: LengthUnit): number {
  return unit === 'in' ? round(cm / CM_PER_IN) : round(cm, 0);
}

/** A number the user typed (cm or in) → cm for storage, 1 decimal like the database. */
export function toCm(value: number, unit: LengthUnit): number {
  return unit === 'in' ? round(value * CM_PER_IN) : value;
}

/** Allowed height range in the user's unit (50–260 cm). */
export const heightRange = (unit: LengthUnit): [number, number] => (unit === 'in' ? [20, 102] : [50, 260]);

// ---------- cardio: distance, time, pace ----------
const M_PER_MI = 1609.344;

/** meters → km or mi, to 0.01. */
export function displayDistance(m: number, unit: DistanceUnit): number {
  return round(m / (unit === 'mi' ? M_PER_MI : 1000), 2);
}

/** km or mi typed by the user → meters (1 decimal, like the database). */
export function toMeters(value: number, unit: DistanceUnit): number {
  return round(value * (unit === 'mi' ? M_PER_MI : 1000));
}

/** Stepper increment for distance: 0.5 km or 0.25 mi. */
export const distanceStep = (unit: DistanceUnit) => (unit === 'mi' ? 0.25 : 0.5);

/** seconds → `5:07` or `1:02:30`. */
export function formatClock(sec: number): string {
  const t = Math.max(0, Math.round(sec));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  const ss = String(s).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

/** Time per km / mi as `5:30`, or null when time or distance is missing. */
export function pace(durationSec: number | null | undefined, distanceM: number | null | undefined, unit: DistanceUnit): string | null {
  if (!durationSec || !distanceM) return null;
  return formatClock(durationSec / (distanceM / (unit === 'mi' ? M_PER_MI : 1000)));
}
