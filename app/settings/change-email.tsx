import { router } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { Button, Field, Screen, T } from '@/src/components/ui';
import { changeEmail } from '@/src/features/auth/api';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { authErrorMessage } from '@/src/features/auth/errors';
import { cleanEmail } from '@/src/lib/text';
import { he } from '@/src/strings/he';

export default function ChangeEmail() {
  const { session } = useAuth();
  const current = session?.user.email ?? '';
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  const save = async () => {
    const next = cleanEmail(email);
    if (!/^\S+@\S+\.\S+$/.test(next)) return setError(he.auth.errors.invalidEmail);
    if (next === current) return router.back();
    setError(undefined);
    setLoading(true);
    try {
      await changeEmail(next);
      Alert.alert(he.settings.changeEmailSent);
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
          {he.settings.currentEmail}: {current}
        </T>
      ) : null}
      <Field
        label={he.settings.newEmail}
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
      <Button title={he.common.save} loading={loading} onPress={save} />
    </Screen>
  );
}
