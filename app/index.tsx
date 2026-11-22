import { Redirect } from 'expo-router';

import { useAuth } from '@/src/features/auth/AuthProvider';
import { useSettings } from '@/src/stores/settings';

export default function Index() {
  const { status } = useAuth();
  const onboarding = useSettings((s) => s.onboardingPending);
  if (status === 'signedOut') return <Redirect href="/welcome" />;
  if (status === 'needsProfile') return <Redirect href="/complete-profile" />;
  if (onboarding) return <Redirect href="/onboarding/weight" />;
  return <Redirect href="/workout" />;
}
