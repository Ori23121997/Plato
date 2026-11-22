import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { DevSettings, I18nManager } from 'react-native';
import 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from '@/src/features/auth/AuthProvider';
import { he } from '@/src/strings/he';
import { colors } from '@/src/theme';

export { ErrorBoundary } from 'expo-router';

// Hebrew-only app: production builds get RTL from the expo-localization plugin (app.json).
// Expo Go ignores that, so force it at runtime once and reload.
if (!I18nManager.isRTL) {
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(true);
  if (__DEV__) setTimeout(() => DevSettings.reload(), 0);
}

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

      <Stack.Protected guard={status === 'ready'}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="program/[id]" options={{ title: '' }} />
        <Stack.Screen name="program/exercise" options={{ presentation: 'modal', title: '' }} />
        <Stack.Screen name="program/pick-exercise" options={{ presentation: 'modal', title: he.programs.pickExercise }} />
        <Stack.Screen name="session" options={{ presentation: 'fullScreenModal', headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="finish" options={{ presentation: 'modal', title: he.workout.summary }} />
        <Stack.Screen name="history/[id]" options={{ title: '' }} />
        <Stack.Screen name="settings/index" options={{ title: he.profile.settings }} />
        <Stack.Screen name="settings/level" options={{ title: he.settings.level }} />
        <Stack.Screen name="settings/goal" options={{ title: he.settings.goal }} />
        <Stack.Screen name="settings/week-start" options={{ title: he.settings.weekStart }} />
        <Stack.Screen name="settings/account" options={{ title: he.settings.account }} />
        <Stack.Screen name="settings/change-email" options={{ title: he.settings.changeEmail }} />
        <Stack.Screen name="settings/change-password" options={{ title: he.settings.changePassword }} />
        <Stack.Screen name="edit-profile" options={{ presentation: 'modal', title: he.profile.editProfile }} />
      </Stack.Protected>
    </Stack>
  );
}
