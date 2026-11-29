import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { DevSettings, I18nManager } from 'react-native';
import 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from '@/src/features/auth/AuthProvider';
import { useOnboardingPending } from '@/src/features/onboarding/OnboardingStep';
import { useUpdateRequired } from '@/src/features/update/minVersion';
import { UpdateRequiredScreen } from '@/src/features/update/UpdateRequiredScreen';
import { useSettingsHydrated } from '@/src/stores/settings';
import { he } from '@/src/strings/he';
import { colors } from '@/src/theme';

export { ErrorBoundary } from 'expo-router';

// Hebrew-only app: production builds get RTL from the expo-localization plugin (app.json).
// Expo Go ignores that, so force it at runtime once and reload.
if (!I18nManager.isRTL) {
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(true);
  // DevSettings.reload doesn't exist in the browser (web dev builds), only on the phone.
  if (__DEV__ && DevSettings?.reload) setTimeout(() => DevSettings.reload(), 0);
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
  const onboarding = useOnboardingPending();
  const settingsReady = useSettingsHydrated(); // the onboarding flag lives there
  const loading = status === 'loading' || !settingsReady;
  const update = useUpdateRequired(); // this build is too old (server-side app_config)

  useEffect(() => {
    if (!loading) SplashScreen.hideAsync();
  }, [loading]);

  if (loading) return null; // splash stays visible
  if (update) return <UpdateRequiredScreen storeUrl={update.storeUrl} />;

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
      {/* readable before signing in too (linked from sign-up) */}
      <Stack.Screen name="privacy" options={{ title: he.menu.privacy }} />
      <Stack.Screen name="terms" options={{ title: he.menu.terms }} />
      {/* opened by the password-reset email while signed out, so outside the guards */}
      <Stack.Screen name="reset-password" options={{ title: '', headerBackVisible: false, gestureEnabled: false }} />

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
        <Stack.Screen name="plans/[id]" options={{ title: '' }} />
        <Stack.Screen name="program/pick-exercise" options={{ presentation: 'modal', title: he.programs.pickExercise }} />
        <Stack.Screen name="session" options={{ presentation: 'fullScreenModal', headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="finish" options={{ presentation: 'modal', title: he.workout.summary }} />
        <Stack.Screen name="history/[id]" options={{ title: '' }} />
        <Stack.Screen name="share/[id]" options={{ presentation: 'modal', title: he.share.title }} />
        <Stack.Screen name="settings/index" options={{ title: he.profile.settings }} />
        <Stack.Screen name="settings/level" options={{ title: he.settings.level }} />
        <Stack.Screen name="settings/goal" options={{ title: he.settings.goal }} />
        <Stack.Screen name="settings/account" options={{ title: he.settings.account }} />
        <Stack.Screen name="settings/change-email" options={{ title: he.settings.changeEmail }} />
        <Stack.Screen name="settings/change-password" options={{ title: he.settings.changePassword }} />
        <Stack.Screen name="settings/units" options={{ title: he.menu.units }} />
        <Stack.Screen name="settings/export" options={{ title: he.menu.exportData }} />
        <Stack.Screen name="settings/faq" options={{ title: he.menu.faq }} />
        <Stack.Screen name="settings/guide" options={{ title: he.menu.guide }} />
        <Stack.Screen name="settings/feedback" options={{ title: he.feedback.title }} />
        <Stack.Screen name="settings/contact" options={{ title: he.menu.contact }} />
        <Stack.Screen name="settings/about" options={{ title: he.menu.about }} />
        <Stack.Screen name="edit-profile" options={{ presentation: 'modal', title: he.profile.editProfile }} />
      </Stack.Protected>
    </Stack>
  );
}
