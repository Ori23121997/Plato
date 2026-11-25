import { router } from 'expo-router';
import { ReactNode } from 'react';
import { View } from 'react-native';

import { Button, Screen, T } from '../../components/ui';
import { useSettings } from '../../stores/settings';
import { he } from '../../strings/he';
import { spacing } from '../../theme';
import { useAuth } from '../auth/AuthProvider';

/** The questions asked one per screen after sign-up, in order. */
export const ONBOARDING_STEPS = ['/onboarding/weight', '/onboarding/height', '/onboarding/level'] as const;

/** Next question, or into the app after the last one (the root layout's guard switches to the tabs). */
export function goToStep(step: number) {
  const next = ONBOARDING_STEPS[step]; // `step` is 1-based, so this is the following screen
  if (next) router.push(next);
  else useSettings.getState().setOnboardingFor(null);
}

/**
 * One onboarding question: step counter, title, the answer UI, a "next" button, and
 * "leave for later" pinned to the bottom (skips this question; it can be filled in from the profile).
 */
export function OnboardingStep({
  step,
  title,
  subtitle,
  children,
  onNext,
  nextDisabled,
}: {
  step: number;
  title: string;
  subtitle: string;
  children: ReactNode;
  onNext: () => void;
  nextDisabled?: boolean;
}) {
  const last = step === ONBOARDING_STEPS.length;
  return (
    <Screen edges={['bottom']} style={{ flexGrow: 1 }}>
      <View style={{ gap: spacing.xs }}>
        <T variant="small" muted>
          {he.onboarding.step(step, ONBOARDING_STEPS.length)}
        </T>
        <T variant="title">{title}</T>
        <T muted>{subtitle}</T>
      </View>
      {children}
      <Button title={last ? he.onboarding.finish : he.onboarding.next} onPress={onNext} disabled={nextDisabled} />
      {/* spacer: keeps "leave for later" at the bottom of the screen */}
      <View style={{ flex: 1 }} />
      <Button variant="ghost" title={he.onboarding.later} onPress={() => goToStep(step)} />
    </Screen>
  );
}

/** Text from a number field → number, or null while it's empty. Accepts "72,5". */
export const parseNumber = (t: string) => {
  const clean = t.replace(',', '.').replace(/[^0-9.]/g, '');
  return clean === '' ? null : Number(clean);
};

/** Whether the signed-in account still has to answer the post-sign-up questions. */
export function useOnboardingPending() {
  const { session } = useAuth();
  const key = useSettings((s) => s.onboardingFor);
  if (!key || !session) return false;
  return key === session.user.email?.toLowerCase() || key === session.user.id;
}
