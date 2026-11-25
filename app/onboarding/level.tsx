import { useState } from 'react';

import { SettingsGroup, SettingsRow } from '@/src/components/SettingsList';
import { goToStep, OnboardingStep } from '@/src/features/onboarding/OnboardingStep';
import { levelOptions } from '@/src/features/settings/options';
import { useData } from '@/src/stores/data';
import { he } from '@/src/strings/he';
import type { Level } from '@/src/types/models';

export default function OnboardingLevel() {
  const [level, setLevel] = useState<Level | null>(useData.getState().profile?.level ?? null);
  return (
    <OnboardingStep
      step={3}
      title={he.onboarding.levelTitle}
      subtitle={he.onboarding.levelSub}
      nextDisabled={!level}
      onNext={() => {
        if (level) useData.getState().updateProfile({ level });
        goToStep(3);
      }}>
      <SettingsGroup>
        {levelOptions.map((o) => (
          <SettingsRow key={o.key} label={o.label} selected={o.key === level} onPress={() => setLevel(o.key)} />
        ))}
      </SettingsGroup>
    </OnboardingStep>
  );
}
