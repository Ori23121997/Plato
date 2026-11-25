import { Redirect } from 'expo-router';

import { useAuth } from '@/src/features/auth/AuthProvider';
import { useOnboardingPending } from '@/src/features/onboarding/OnboardingStep';

export default function Index() {
  const { status } = useAuth();
  const onboarding = useOnboardingPending();
  if (status === 'signedOut') return <Redirect href="/welcome" />;
  if (status === 'needsProfile') return <Redirect href="/complete-profile" />;
  if (onboarding) return <Redirect href="/onboarding/weight" />;
  return <Redirect href="/workout" />;
}
