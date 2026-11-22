import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert } from 'react-native';

import { Button, Field, Screen, T } from '@/src/components/ui';
import { resetPassword, signInEmail } from '@/src/features/auth/api';
import { authErrorMessage } from '@/src/features/auth/errors';
import { SignInForm, signInSchema } from '@/src/features/auth/validation';
import { tr } from '@/src/strings';

export default function SignIn() {
  const [loading, setLoading] = useState(false);
  const {
    control,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<SignInForm>({ resolver: zodResolver(signInSchema), defaultValues: { email: '', password: '' } });

  const onSubmit = handleSubmit(async ({ email, password }) => {
    setLoading(true);
    try {
      await signInEmail(email, password);
    } catch (e) {
      Alert.alert(tr.common.error, authErrorMessage(e));
    } finally {
      setLoading(false);
    }
  });

  const onForgot = async () => {
    const email = getValues('email');
    if (!email) return Alert.alert(tr.auth.forgotPassword, tr.auth.errors.invalidEmail);
    try {
      await resetPassword(email);
      Alert.alert(tr.auth.forgotPassword, tr.auth.resetSent);
    } catch (e) {
      Alert.alert(tr.common.error, authErrorMessage(e));
    }
  };

  return (
    <Screen edges={[]}>
      <T variant="title">{tr.auth.signIn}</T>
      <Controller
        control={control}
        name="email"
        render={({ field }) => (
          <Field
            label={tr.auth.email}
            value={field.value}
            onChangeText={field.onChange}
            error={errors.email?.message}
            ltr
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field }) => (
          <Field
            label={tr.auth.password}
            value={field.value}
            onChangeText={field.onChange}
            error={errors.password?.message}
            secureTextEntry
            ltr
            autoComplete="current-password"
          />
        )}
      />
      <Button title={tr.auth.signIn} loading={loading} onPress={onSubmit} />
      <Button variant="ghost" title={tr.auth.forgotPassword} onPress={onForgot} />
      <Button variant="ghost" title={tr.auth.noAccount} onPress={() => router.replace('/(auth)/sign-up')} />
    </Screen>
  );
}
