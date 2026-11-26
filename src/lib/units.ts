import type { LengthUnit, Units } from '../stores/settings';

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
