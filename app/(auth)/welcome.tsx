import * as AppleAuthentication from 'expo-apple-authentication';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Platform, View } from 'react-native';

import { PlatoLogo } from '@/src/components/PlatoLogo';
import { Button, Screen, T } from '@/src/components/ui';
import { appleEnabled, signInApple, signInGoogle } from '@/src/features/auth/api';
import { authErrorMessage } from '@/src/features/auth/errors';
import { isSupabaseConfigured } from '@/src/lib/supabase';
import { tr } from '@/src/strings';
import { colors, radius, spacing } from '@/src/theme';

export default function Welcome() {
  const [busy, setBusy] = useState<'google' | 'apple' | null>(null);
  const [appleAvailable, setAppleAvailable] = useState(false);

  useEffect(() => {
    if (appleEnabled && Platform.OS === 'ios') AppleAuthentication.isAvailableAsync().then(setAppleAvailable);
  }, []);

  const run = async (which: 'google' | 'apple', fn: () => Promise<boolean>) => {
    setBusy(which);
    try {
      await fn(); // on success AuthProvider routes automatically
    } catch (e) {
      Alert.alert(tr.common.error, authErrorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Screen style={{ flexGrow: 1, justifyContent: 'center' }} edges={['top', 'bottom']}>
      <View style={{ alignItems: 'center', gap: spacing.md, marginBottom: spacing.xxl }}>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <PlatoLogo size={150} />
        </View>
        <T variant="title" center>
          {tr.appName}
        </T>
        <T muted center>
          {tr.tagline}
        </T>
      </View>

      {!isSupabaseConfigured ? (
        <T center style={{ color: colors.danger }}>
          {tr.common.supabaseMissing}
        </T>
      ) : null}

      <View style={{ gap: spacing.md }}>
        {appleAvailable ? (
          <AppleAuthentication.AppleAuthenticationButton
            buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
            buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
            cornerRadius={radius.md}
            style={{ height: 52 }}
            onPress={() => run('apple', signInApple)}
          />
        ) : null}
        <Button
          variant="secondary"
          title={tr.auth.continueGoogle}
          loading={busy === 'google'}
          onPress={() => run('google', signInGoogle)}
        />
        <Button title={tr.auth.continueEmail} onPress={() => router.push('/(auth)/sign-up')} />
        <Button variant="ghost" title={tr.auth.haveAccount} onPress={() => router.push('/(auth)/sign-in')} />
      </View>
    </Screen>
  );
}
