import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert } from 'react-native';

import { Button, Field, Screen, T } from '@/src/components/ui';
import { signUpEmail, usernameAvailable } from '@/src/features/auth/api';
import { authErrorMessage } from '@/src/features/auth/errors';
import { PrivacyConsent } from '@/src/features/auth/PrivacyConsent';
import { ProfileFields } from '@/src/features/auth/ProfileFields';
import { SignUpForm, signUpSchema } from '@/src/features/auth/validation';
import { useSettings } from '@/src/stores/settings';
import { he } from '@/src/strings/he';

export default function SignUp() {
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [triedSubmit, setTriedSubmit] = useState(false);
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SignUpForm>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      full_name: '',
      username: '',
      birth_date: '',
      gender: null,
      weight_kg: null,
      height_cm: null,
      level: null,
      email: '',
      password: '',
      confirm: '',
    },
  });

  const submit = handleSubmit(async ({ confirm: _c, ...values }) => {
    if (!agreed) return; // the privacy box shows its own error
    setLoading(true);
    try {
      if (!(await usernameAvailable(values.username))) {
        setError('username', { message: he.auth.errors.usernameTaken });
        return;
      }
      // weight, height and level are asked one per screen once the account exists
      useSettings.getState().setOnboardingFor(values.email.trim().toLowerCase());
      const { needsEmailConfirm } = await signUpEmail(values);
      if (needsEmailConfirm) {
        Alert.alert(he.auth.signUp, he.auth.checkEmail);
        router.replace('/(auth)/sign-in');
      }
      // otherwise AuthProvider picks up the new session and routes into the app
    } catch (e) {
      useSettings.getState().setOnboardingFor(null);
      Alert.alert(he.common.error, authErrorMessage(e));
    } finally {
      setLoading(false);
    }
  });

  const onSubmit = () => {
    setTriedSubmit(true);
    void submit(); // also shows the form's own errors
  };

  return (
    <Screen edges={[]}>
      <T variant="title">{he.auth.signUp}</T>
      <ProfileFields control={control} errors={errors} />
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
            autoComplete="new-password"
          />
        )}
      />
      <Controller
        control={control}
        name="confirm"
        render={({ field }) => (
          <Field
            label={he.auth.confirmPassword}
            value={field.value}
            onChangeText={field.onChange}
            error={errors.confirm?.message}
            secureTextEntry
            ltr
            autoComplete="new-password"
          />
        )}
      />
      <PrivacyConsent checked={agreed} onChange={setAgreed} showError={triedSubmit} />
      <Button title={he.auth.signUp} loading={loading} onPress={onSubmit} />
      <Button variant="ghost" title={he.auth.haveAccount} onPress={() => router.replace('/(auth)/sign-in')} />
    </Screen>
  );
}
