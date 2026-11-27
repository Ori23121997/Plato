import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Button, Field, Screen, T } from '@/src/components/ui';
import { resetPassword } from '@/src/features/auth/api';
import { authErrorMessage } from '@/src/features/auth/errors';
import { cleanEmail } from '@/src/lib/text';
import { he } from '@/src/strings/he';

/** "Forgot password": asks for the account email and sends a reset link (opened by `app/reset-password.tsx`). */
export default function ForgotPassword() {
  // Prefilled with whatever was typed on the sign-in screen.
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const send = async () => {
    const value = cleanEmail(email);
    if (!/^\S+@\S+\.\S+$/.test(value)) return setError(he.auth.errors.invalidEmail);
    setError(undefined);
    setLoading(true);
    try {
      await resetPassword(value);
      setSentTo(value);
    } catch (e) {
      setError(authErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  if (sentTo)
    return (
      <Screen edges={[]}>
        <T variant="title">{he.auth.forgotTitle}</T>
        <T>{he.auth.resetSentTo(sentTo)}</T>
        <T muted>{he.auth.resetNotArrived}</T>
        <Button title={he.auth.backToSignIn} onPress={() => router.back()} />
        <Button variant="ghost" title={he.auth.sendAgain} loading={loading} onPress={send} />
      </Screen>
    );

  return (
    <Screen edges={[]}>
      <T variant="title">{he.auth.forgotTitle}</T>
      <T muted>{he.auth.forgotSub}</T>
      <Field
        label={he.auth.email}
        value={email}
        onChangeText={setEmail}
        error={error}
        ltr
        autoFocus={!email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="send"
        onSubmitEditing={send}
      />
      <Button title={he.auth.sendResetLink} loading={loading} onPress={send} />
    </Screen>
  );
}
