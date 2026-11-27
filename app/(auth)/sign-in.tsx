import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert } from 'react-native';

import { Button, Field, Screen, T } from '@/src/components/ui';
import { signInEmail } from '@/src/features/auth/api';
import { authErrorMessage } from '@/src/features/auth/errors';
import { SignInForm, signInSchema } from '@/src/features/auth/validation';
import { he } from '@/src/strings/he';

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
      Alert.alert(he.common.error, authErrorMessage(e));
    } finally {
      setLoading(false);
    }
  });

  // Opens its own screen that asks for the email (prefilled if one was typed here).
  const onForgot = () => router.push({ pathname: '/forgot-password', params: { email: getValues('email') } });

  return (
    <Screen edges={[]}>
      <T variant="title">{he.auth.signIn}</T>
      <Controller
        control={control}
        name="email"
        render={({ field }) => (
          <Field
            label={he.auth.email}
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
            label={he.auth.password}
            value={field.value}
            onChangeText={field.onChange}
            error={errors.password?.message}
            secureTextEntry
            ltr
            autoComplete="current-password"
          />
        )}
      />
      <Button title={he.auth.signIn} loading={loading} onPress={onSubmit} />
      <Button variant="ghost" title={he.auth.forgotPassword} onPress={onForgot} />
      <Button variant="ghost" title={he.auth.noAccount} onPress={() => router.replace('/(auth)/sign-up')} />
    </Screen>
  );
}
