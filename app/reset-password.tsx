import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert } from 'react-native';

import { Button, Field, Screen, T } from '@/src/components/ui';
import { changePassword } from '@/src/features/auth/api';
import { authErrorMessage } from '@/src/features/auth/errors';
import { supabase } from '@/src/lib/supabase';
import { he } from '@/src/strings/he';
import { colors } from '@/src/theme';

/**
 * Opened by the password-reset email link (plato://reset-password?code=…). Outside the auth guards,
 * because the user is signed out when the link opens. The code works only on the phone that asked for
 * the reset (PKCE), so on another device it shows how to get a new link.
 */
export default function ResetPassword() {
  const { code } = useLocalSearchParams<{ code?: string }>();
  const [stage, setStage] = useState<'checking' | 'ready' | 'invalid'>(typeof code === 'string' ? 'checking' : 'invalid');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});
  const [loading, setLoading] = useState(false);
  const exchanged = useRef(false); // a code can be used once; don't exchange it twice on re-render

  useEffect(() => {
    if (exchanged.current || typeof code !== 'string') return;
    exchanged.current = true;
    supabase.auth
      .exchangeCodeForSession(code)
      .then(({ error }) => setStage(error ? 'invalid' : 'ready'))
      .catch(() => setStage('invalid'));
  }, [code]);

  const save = async () => {
    if (password.length < 8) return setErrors({ password: he.auth.errors.shortPassword });
    if (password !== confirm) return setErrors({ confirm: he.auth.errors.passwordsMismatch });
    setErrors({});
    setLoading(true);
    try {
      await changePassword(password);
      Alert.alert(he.settings.changePasswordDone);
      router.replace('/'); // signed in now: on to the app
    } catch (e) {
      setErrors({ password: authErrorMessage(e) });
    } finally {
      setLoading(false);
    }
  };

  if (stage === 'checking')
    return (
      <Screen edges={[]}>
        <ActivityIndicator color={colors.primaryText} />
        <T muted center>
          {he.auth.checkingLink}
        </T>
      </Screen>
    );

  if (stage === 'invalid')
    return (
      <Screen edges={[]}>
        <T variant="title">{he.auth.forgotTitle}</T>
        <T>{he.auth.resetLinkInvalid}</T>
        <Button title={he.auth.requestNewLink} onPress={() => router.replace('/forgot-password')} />
        <Button variant="ghost" title={he.auth.backToSignIn} onPress={() => router.replace('/')} />
      </Screen>
    );

  return (
    <Screen edges={[]}>
      <T variant="title">{he.auth.newPasswordTitle}</T>
      <Field
        label={he.settings.newPassword}
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        ltr
        autoFocus
        secureTextEntry
        textContentType="newPassword"
      />
      <Field
        label={he.auth.confirmPassword}
        value={confirm}
        onChangeText={setConfirm}
        error={errors.confirm}
        ltr
        secureTextEntry
        textContentType="newPassword"
        onSubmitEditing={save}
      />
      <Button title={he.common.save} loading={loading} onPress={save} />
    </Screen>
  );
}
