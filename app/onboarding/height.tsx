import { useState } from 'react';

import { Field } from '@/src/components/ui';
import { goToStep, OnboardingStep, parseNumber } from '@/src/features/onboarding/OnboardingStep';
import { useUnits } from '@/src/lib/useUnits';
import { useData } from '@/src/stores/data';
import { he } from '@/src/strings/he';

/** Height in the chosen length unit (cm or in); stored in cm. */
export default function OnboardingHeight() {
  const u = useUnits();
  const [text, setText] = useState('');
  const [error, setError] = useState<string>();
  const value = parseNumber(text);
  const [min, max] = u.hRange;

  const next = () => {
    if (value == null || !Number.isFinite(value) || value < min || value > max) return setError(`${min}–${max}`);
    const cm = u.toCm(value);
    useData.getState().addMeasurement({ height_cm: cm });
    useData.getState().updateProfile({ height_cm: cm });
    goToStep(2);
  };

  return (
    <OnboardingStep step={2} title={he.onboarding.heightTitle} subtitle={he.onboarding.heightSub} onNext={next} nextDisabled={value == null}>
      <Field
        label={`${he.auth.height} (${u.hUnit})`}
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
