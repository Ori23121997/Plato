import type { Units } from '../stores/settings';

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

/** cm → `178` (metric) or `5'10"` (imperial). */
export function formatHeight(cm: number, units: Units): string {
  if (units === 'metric') return String(round(cm, 0));
  const totalIn = Math.round(cm / CM_PER_IN);
  return `${Math.floor(totalIn / 12)}'${totalIn % 12}"`;
}

export const feetInchesToCm = (feet: number, inches: number) => round((feet * 12 + inches) * CM_PER_IN);

/** Parses `5'10"`, `5 10`, `5.10` or `5` (feet only) into cm; null if it doesn't look like a height. */
export function parseFeetInches(text: string): number | null {
  const m = text.trim().match(/^(\d)\s*(?:['’׳.\s]\s*(\d{1,2}(?:\.\d+)?)?\s*["”״]?)?$/);
  if (!m) return null;
  const feet = Number(m[1]);
  const inches = m[2] ? Number(m[2]) : 0;
  if (inches >= 12) return null;
  return feetInchesToCm(feet, inches);
}
