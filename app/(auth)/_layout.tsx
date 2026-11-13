import { Stack } from 'expo-router';

import { colors } from '@/src/theme';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerTintColor: colors.black, headerShadowVisible: false, headerBackButtonDisplayMode: 'minimal', title: '' }}>
      <Stack.Screen name="welcome" options={{ headerShown: false }} />
    </Stack>
  );
}
