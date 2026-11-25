import { useUnits } from '../lib/useUnits';
import { Stepper } from './ui';

/** A Stepper for weights: shows kg or lb (by the units setting), but always reports kg. */
export function WeightStepper({
  value,
  onChange,
  allowEmpty,
  showUnit,
}: {
  /** kg */
  value: number | null;
  /** kg */
  onChange: (kg: number | null) => void;
  allowEmpty?: boolean;
  /** Show the unit inside the stepper (for rows that don't already say it). */
  showUnit?: boolean;
}) {
  const { w, toKg, wStep, wUnit, units } = useUnits();
  return (
    <Stepper
      value={value == null ? null : w(value)}
      step={wStep}
      max={units === 'imperial' ? 2200 : 1000}
      allowEmpty={allowEmpty}
      suffix={showUnit ? wUnit : undefined}
      onChange={(v) => onChange(v == null ? null : toKg(v))}
    />
  );
}
