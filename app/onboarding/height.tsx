import { useState } from 'react';
import { View } from 'react-native';

import { Field } from '@/src/components/ui';
import { goToStep, OnboardingStep, parseNumber } from '@/src/features/onboarding/OnboardingStep';
import { feetInchesToCm } from '@/src/lib/units';
import { useData } from '@/src/stores/data';
import { useSettings } from '@/src/stores/settings';
import { he } from '@/src/strings/he';
import { spacing } from '@/src/theme';

const MIN_CM = 50;
const MAX_CM = 260;

export default function OnboardingHeight() {
  const units = useSettings((s) => s.units);
  const [main, setMain] = useState(''); // cm, or feet for imperial
  const [inches, setInches] = useState('');
  const [error, setError] = useState<string>();

  const a = parseNumber(main);
  const b = parseNumber(inches) ?? 0;
  const cm = a == null ? null : units === 'imperial' ? feetInchesToCm(a, b) : a;

  const next = () => {
    if (cm == null || !Number.isFinite(cm) || cm < MIN_CM || cm > MAX_CM || b >= 12) {
      return setError(units === 'imperial' ? `1'8"–8'6"` : `${MIN_CM}–${MAX_CM}`);
    }
    useData.getState().addMeasurement({ height_cm: cm });
    useData.getState().updateProfile({ height_cm: cm });
    goToStep(2);
  };

  const edit = (setter: (t: string) => void) => (t: string) => {
    setter(t);
    setError(undefined);
  };

  return (
    <OnboardingStep step={2} title={he.onboarding.heightTitle} subtitle={he.onboarding.heightSub} onNext={next} nextDisabled={a == null}>
      {units === 'imperial' ? (
        // two short fields side by side: fits easily in 343pt
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <Field label={he.common.feet} value={main} onChangeText={edit(setMain)} keyboardType="number-pad" error={error} />
          </View>
          <View style={{ flex: 1 }}>
            <Field label={he.common.inches} value={inches} onChangeText={edit(setInches)} keyboardType="decimal-pad" />
          </View>
        </View>
      ) : (
        <Field
          label={`${he.auth.height} (${he.common.cm})`}
          value={main}
          onChangeText={edit(setMain)}
          keyboardType="decimal-pad"
          error={error}
        />
      )}
    </OnboardingStep>
  );
}
