import { router } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { Button, Field, Screen, T } from '@/src/components/ui';
import { changeEmail } from '@/src/features/auth/api';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { authErrorMessage } from '@/src/features/auth/errors';
import { cleanEmail } from '@/src/lib/text';
import { tr } from '@/src/strings';

export default function ChangeEmail() {
  const { session } = useAuth();
  const current = session?.user.email ?? '';
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  const save = async () => {
    const next = cleanEmail(email);
    if (!/^\S+@\S+\.\S+$/.test(next)) return setError(tr.auth.errors.invalidEmail);
    if (next === current) return router.back();
    setError(undefined);
    setLoading(true);
    try {
      await changeEmail(next);
      Alert.alert(tr.settings.changeEmailSent);
      router.back();
    } catch (e) {
      setError(authErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen edges={[]}>
      {current ? (
        <T muted>
          {tr.settings.currentEmail}: {current}
        </T>
      ) : null}
      <Field
        label={tr.settings.newEmail}
        value={email}
        onChangeText={setEmail}
        error={error}
        ltr
        autoFocus
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        textContentType="emailAddress"
        onSubmitEditing={save}
      />
      <Button title={tr.common.save} loading={loading} onPress={save} />
    </Screen>
  );
}
