import { DistanceUnit, LengthUnit, Units, useSettings } from '../stores/settings';
import { he } from '../strings/he';
import { displayDistance, displayLength, displayWeight, distanceStep, heightRange, pace, toCm, toKg, toMeters, weightStep } from './units';

/** Unit-aware helpers for screens. Values in the store are always kg / cm. */
export function unitsHelpers(units: Units, lengthUnit: LengthUnit = 'cm', distanceUnit: DistanceUnit = 'km') {
  const dUnit = distanceUnit === 'mi' ? he.common.mi : he.common.km;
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
    distanceUnit,
    /** "ק"מ" / "mi" */
    dUnit,
    /** meters → number in the user's distance unit */
    d: (m: number) => displayDistance(m, distanceUnit),
    /** meters → "5 ק"מ" / "3.11 mi" */
    dText: (m: number) => `${displayDistance(m, distanceUnit)} ${dUnit}`,
    /** number in the user's distance unit → meters */
    toM: (v: number) => toMeters(v, distanceUnit),
    dStep: distanceStep(distanceUnit),
    /** "5:30 לק"מ" or null */
    paceText: (sec: number | null | undefined, m: number | null | undefined) => {
      const p = pace(sec, m, distanceUnit);
      return p ? `${p} ${he.cardio.per}${dUnit}` : null;
    },
  };
}

export function useUnits() {
  const units = useSettings((s) => s.units);
  const lengthUnit = useSettings((s) => s.lengthUnit);
  const distanceUnit = useSettings((s) => s.distanceUnit);
  return unitsHelpers(units, lengthUnit, distanceUnit);
}
