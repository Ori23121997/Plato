import { LengthUnit, Units, useSettings } from '../stores/settings';
import { he } from '../strings/he';
import { displayLength, displayWeight, heightRange, toCm, toKg, weightStep } from './units';

/** Unit-aware helpers for screens. Values in the store are always kg / cm. */
export function unitsHelpers(units: Units, lengthUnit: LengthUnit = 'cm') {
  const hUnit = lengthUnit === 'in' ? he.common.inch : he.common.cm;
  const imperial = units === 'imperial';
  return {
    units,
    /** "ק"ג" / "lb" */
    wUnit: imperial ? he.common.lb : he.common.kg,
    /** kg → number in the user's unit */
    w: (kg: number) => displayWeight(kg, units),
    /** kg → "60 ק"ג" / "132.3 lb" */
    wText: (kg: number) => `${displayWeight(kg, units)} ${imperial ? he.common.lb : he.common.kg}`,
    /** number in the user's unit → kg */
    toKg: (v: number) => toKg(v, units),
    wStep: weightStep(units),
    lengthUnit,
    /** "ס"מ" / "in" */
    hUnit,
    /** cm → number in the user's length unit */
    h: (cm: number) => displayLength(cm, lengthUnit),
    /** cm → "178 ס"מ" / "70.1 in" */
    hText: (cm: number) => `${displayLength(cm, lengthUnit)} ${hUnit}`,
    /** number in the user's length unit → cm */
    toCm: (v: number) => toCm(v, lengthUnit),
    hRange: heightRange(lengthUnit),
  };
}

export function useUnits() {
  const units = useSettings((s) => s.units);
  const lengthUnit = useSettings((s) => s.lengthUnit);
  return unitsHelpers(units, lengthUnit);
}
