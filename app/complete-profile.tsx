import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert, View } from 'react-native';

import { PlatoLogo } from '@/src/components/PlatoLogo';
import { Button, Screen, T } from '@/src/components/ui';
import { createProfile, signOut, usernameAvailable } from '@/src/features/auth/api';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { authErrorMessage } from '@/src/features/auth/errors';
import { PrivacyConsent } from '@/src/features/auth/PrivacyConsent';
import { ProfileFields } from '@/src/features/auth/ProfileFields';
import { ProfileForm, profileSchema } from '@/src/features/auth/validation';
import { useData } from '@/src/stores/data';
import { useSettings } from '@/src/stores/settings';
import { he } from '@/src/strings/he';

/** Shown after Google/Apple sign-in, when the provider didn't give us the required fields. */
export default function CompleteProfile() {
  const { session, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [triedSubmit, setTriedSubmit] = useState(false);
  const meta = session?.user.user_metadata ?? {};
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: meta.full_name ?? meta.name ?? '',
      username: '',
      birth_date: '',
      gender: null,
      weight_kg: null,
      height_cm: null,
      level: null,
    },
  });

  const submit = handleSubmit(async ({ weight_kg, ...values }) => {
    if (!agreed) return; // the privacy box shows its own error
    if (!session) return;
    setLoading(true);
    try {
      if (!(await usernameAvailable(values.username))) {
        setError('username', { message: he.auth.errors.usernameTaken });
        return;
      }
      const profile = await createProfile({ id: session.user.id, ...values }, weight_kg);
      useData.getState().setProfile(profile);
      // weight, height and level come next, one question per screen
      useSettings.getState().setOnboardingFor(session.user.email?.toLowerCase() ?? session.user.id);
      await refreshProfile();
    } catch (e) {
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
    <Screen>
      <View style={{ alignItems: 'center' }}>
        <PlatoLogo size={90} />
      </View>
      <T variant="title" center>
        {he.auth.completeProfileTitle}
      </T>
      <T muted center>
        {he.auth.completeProfileSub}
      </T>
      <ProfileFields control={control} errors={errors} />
      <PrivacyConsent checked={agreed} onChange={setAgreed} showError={triedSubmit} />
      <Button title={he.common.save} loading={loading} onPress={onSubmit} />
      <Button variant="ghost" title={he.auth.signOut} onPress={signOut} />
    </Screen>
  );
}
