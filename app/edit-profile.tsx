import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert } from 'react-native';

import { Button, Screen } from '@/src/components/ui';
import { usernameAvailable } from '@/src/features/auth/api';
import { ProfileFields } from '@/src/features/auth/ProfileFields';
import { ProfileForm, profileSchema } from '@/src/features/auth/validation';
import { useData } from '@/src/stores/data';
import { he } from '@/src/strings/he';

/** Weight / height are edited from the Profile tab's measure cards (they keep a history). */
export default function EditProfile() {
  const profile = useData((s) => s.profile);
  const [loading, setLoading] = useState(false);
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: profile?.full_name ?? '',
      username: profile?.username ?? '',
      birth_date: profile?.birth_date ?? '',
      gender: profile?.gender ?? null,
      weight_kg: null,
      height_cm: profile?.height_cm ?? null,
      level: profile?.level ?? null,
    },
  });

  if (!profile) return null;

  const onSubmit = handleSubmit(async ({ weight_kg: _w, height_cm: _h, ...values }) => {
    setLoading(true);
    try {
      if (values.username.toLowerCase() !== profile.username.toLowerCase() && !(await usernameAvailable(values.username))) {
        setError('username', { message: he.auth.errors.usernameTaken });
        return;
      }
      useData.getState().updateProfile(values);
      router.back();
    } catch (e) {
      Alert.alert(he.common.error, e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  });

  return (
    <Screen edges={[]}>
      <ProfileFields control={control} errors={errors} hideMeasures />
      <Button title={he.common.save} loading={loading} onPress={onSubmit} />
    </Screen>
  );
}
