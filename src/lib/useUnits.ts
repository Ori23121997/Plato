import { Units, useSettings } from '../stores/settings';
import { he } from '../strings/he';
import { displayWeight, formatHeight, toKg, weightStep } from './units';

/** Unit-aware helpers for screens. Values in the store are always kg / cm. */
export function unitsHelpers(units: Units) {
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
    /** cm → "178 ס"מ" / `5'10"` */
    hText: (cm: number) => (imperial ? formatHeight(cm, units) : `${formatHeight(cm, units)} ${he.common.cm}`),
  };
}

export function useUnits() {
  return unitsHelpers(useSettings((s) => s.units));
}
