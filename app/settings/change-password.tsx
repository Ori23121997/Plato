import { router } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { Button, Field, Screen } from '@/src/components/ui';
import { changePassword } from '@/src/features/auth/api';
import { authErrorMessage } from '@/src/features/auth/errors';
import { tr } from '@/src/strings';

export default function ChangePassword() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});
  const [loading, setLoading] = useState(false);

  const save = async () => {
    if (password.length < 8) return setErrors({ password: tr.auth.errors.shortPassword });
    if (password !== confirm) return setErrors({ confirm: tr.auth.errors.passwordsMismatch });
    setErrors({});
    setLoading(true);
    try {
      await changePassword(password);
      Alert.alert(tr.settings.changePasswordDone);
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
        label={tr.settings.newPassword}
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        ltr
        autoFocus
        secureTextEntry
        textContentType="newPassword"
      />
      <Field
        label={tr.auth.confirmPassword}
        value={confirm}
        onChangeText={setConfirm}
        error={errors.confirm}
        ltr
        secureTextEntry
        textContentType="newPassword"
        onSubmitEditing={save}
      />
      <Button title={tr.common.save} loading={loading} onPress={save} />
    </Screen>
  );
}
