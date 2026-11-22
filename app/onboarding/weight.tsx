import { useState } from 'react';

import { Field } from '@/src/components/ui';
import { goToStep, OnboardingStep, parseNumber } from '@/src/features/onboarding/OnboardingStep';
import { bodyWeightRange, toKg } from '@/src/lib/units';
import { useData } from '@/src/stores/data';
import { useSettings } from '@/src/stores/settings';
import { tr } from '@/src/strings';

export default function OnboardingWeight() {
  const units = useSettings((s) => s.units);
  const [text, setText] = useState('');
  const [error, setError] = useState<string>();
  const value = parseNumber(text);
  const [min, max] = bodyWeightRange(units);

  const next = () => {
    if (value == null || !Number.isFinite(value) || value < min || value > max) return setError(`${min}–${max}`);
    useData.getState().addMeasurement({ weight_kg: toKg(value, units) });
    goToStep(1);
  };

  return (
    <OnboardingStep step={1} title={tr.onboarding.weightTitle} subtitle={tr.onboarding.weightSub} onNext={next} nextDisabled={value == null}>
      <Field
        label={`${tr.auth.weight} (${units === 'imperial' ? tr.common.lb : tr.common.kg})`}
        value={text}
        onChangeText={(t) => {
          setText(t);
          setError(undefined);
        }}
        keyboardType="decimal-pad"
        error={error}
      />
    </OnboardingStep>
  );
}
