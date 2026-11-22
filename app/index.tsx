import { Redirect } from 'expo-router';

import { useAuth } from '@/src/features/auth/AuthProvider';

export default function Index() {
  const { status } = useAuth();
  if (status === 'signedOut') return <Redirect href="/welcome" />;
  if (status === 'needsProfile') return <Redirect href="/complete-profile" />;
  return <Redirect href="/workout" />;
}
