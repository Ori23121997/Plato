import { router } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { Button, Field, Screen } from '@/src/components/ui';
import { changePassword } from '@/src/features/auth/api';
import { authErrorMessage } from '@/src/features/auth/errors';
import { he } from '@/src/strings/he';

export default function ChangePassword() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});
  const [loading, setLoading] = useState(false);

  const save = async () => {
    if (password.length < 8) return setErrors({ password: he.auth.errors.shortPassword });
    if (password !== confirm) return setErrors({ confirm: he.auth.errors.passwordsMismatch });
    setErrors({});
    setLoading(true);
    try {
      await changePassword(password);
      Alert.alert(he.settings.changePasswordDone);
      router.back();
    } catch (e) {
      setErrors({ password: authErrorMessage(e) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen edges={[]}>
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
