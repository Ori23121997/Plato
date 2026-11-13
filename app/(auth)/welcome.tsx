import * as AppleAuthentication from 'expo-apple-authentication';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Platform, View } from 'react-native';

import { RaccoonLogo } from '@/src/components/RaccoonLogo';
import { Button, Screen, T } from '@/src/components/ui';
import { appleEnabled, signInApple, signInGoogle } from '@/src/features/auth/api';
import { authErrorMessage } from '@/src/features/auth/errors';
import { isSupabaseConfigured } from '@/src/lib/supabase';
import { he } from '@/src/strings/he';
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
      Alert.alert(he.common.error, authErrorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Screen style={{ flexGrow: 1, justifyContent: 'center' }} edges={['top', 'bottom']}>
      <View style={{ alignItems: 'center', gap: spacing.md, marginBottom: spacing.xxl }}>
        <RaccoonLogo size={150} />
        <T variant="title" center>
          {he.appName}
        </T>
        <T muted center>
          {he.tagline}
        </T>
      </View>

      {!isSupabaseConfigured ? (
        <T center style={{ color: colors.danger }}>
          חסרים פרטי Supabase בקובץ ‎.env (ראו ‎.env.example)
        </T>
      ) : null}

      <View style={{ gap: spacing.md }}>
        {appleAvailable ? (
          <AppleAuthentication.AppleAuthenticationButton
            buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
            buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
            cornerRadius={radius.md}
            style={{ height: 52 }}
            onPress={() => run('apple', signInApple)}
          />
        ) : null}
        <Button
          variant="secondary"
          title={he.auth.continueGoogle}
          loading={busy === 'google'}
          onPress={() => run('google', signInGoogle)}
        />
        <Button title={he.auth.continueEmail} onPress={() => router.push('/(auth)/sign-up')} />
        <Button variant="ghost" title={he.auth.haveAccount} onPress={() => router.push('/(auth)/sign-in')} />
      </View>
    </Screen>
  );
}
