import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from '@/src/features/auth/AuthProvider';
import { useSettings } from '@/src/stores/settings';
import { syncLayoutDirection, tr } from '@/src/strings';
import { colors } from '@/src/theme';

export { ErrorBoundary } from 'expo-router';

// Hebrew = right-to-left, English = left-to-right. The native direction only changes after a
// reload, so on the first launch (or in Expo Go) this sets it and restarts once.
syncLayoutDirection();

SplashScreen.preventAutoHideAsync();

const theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.primaryText,
    background: colors.bg,
    card: colors.bg,
    text: colors.text,
    border: colors.border,
    notification: colors.primary,
  },
};

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider value={theme}>
        <AuthProvider>
          <StatusBar style="light" />
          <RootNav />
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function RootNav() {
  const { status } = useAuth();
  const onboarding = useSettings((s) => s.onboardingPending);

  useEffect(() => {
    if (status !== 'loading') SplashScreen.hideAsync();
  }, [status]);

  if (status === 'loading') return null; // splash stays visible

  return (
    <Stack
      screenOptions={{
        headerTintColor: colors.primaryText,
        headerTitleStyle: { color: colors.text },
        headerStyle: { backgroundColor: colors.bg },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.bg },
        headerBackButtonDisplayMode: 'minimal',
      }}>
      <Stack.Protected guard={status === 'signedOut'}>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      </Stack.Protected>

      <Stack.Protected guard={status === 'needsProfile'}>
        <Stack.Screen name="complete-profile" options={{ headerShown: false }} />
      </Stack.Protected>

      {/* right after sign-up: weight, height and level, one question per screen */}
      <Stack.Protected guard={status === 'ready' && onboarding}>
        <Stack.Screen name="onboarding/weight" options={{ title: '' }} />
        <Stack.Screen name="onboarding/height" options={{ title: '' }} />
        <Stack.Screen name="onboarding/level" options={{ title: '' }} />
      </Stack.Protected>

      <Stack.Protected guard={status === 'ready' && !onboarding}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="program/[id]" options={{ title: '' }} />
        <Stack.Screen name="program/exercise" options={{ presentation: 'modal', title: '' }} />
        <Stack.Screen name="program/pick-exercise" options={{ presentation: 'modal', title: tr.programs.pickExercise }} />
        <Stack.Screen name="session" options={{ presentation: 'fullScreenModal', headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="finish" options={{ presentation: 'modal', title: tr.workout.summary }} />
        <Stack.Screen name="history/[id]" options={{ title: '' }} />
        <Stack.Screen name="settings/index" options={{ title: tr.profile.settings }} />
        <Stack.Screen name="settings/level" options={{ title: tr.settings.level }} />
        <Stack.Screen name="settings/goal" options={{ title: tr.settings.goal }} />
        <Stack.Screen name="settings/week-start" options={{ title: tr.settings.weekStart }} />
        <Stack.Screen name="settings/units" options={{ title: tr.menu.units }} />
        <Stack.Screen name="settings/language" options={{ title: tr.menu.language }} />
        <Stack.Screen name="settings/export" options={{ title: tr.menu.exportData }} />
        <Stack.Screen name="settings/privacy" options={{ title: tr.menu.privacy }} />
        <Stack.Screen name="settings/faq" options={{ title: tr.menu.faq }} />
        <Stack.Screen name="settings/guide" options={{ title: tr.menu.guide }} />
        <Stack.Screen name="settings/contact" options={{ title: tr.menu.contact }} />
        <Stack.Screen name="settings/about" options={{ title: tr.menu.about }} />
        <Stack.Screen name="settings/account" options={{ title: tr.settings.account }} />
        <Stack.Screen name="settings/change-email" options={{ title: tr.settings.changeEmail }} />
        <Stack.Screen name="settings/change-password" options={{ title: tr.settings.changePassword }} />
        <Stack.Screen name="edit-profile" options={{ presentation: 'modal', title: tr.profile.editProfile }} />
      </Stack.Protected>
    </Stack>
  );
}
