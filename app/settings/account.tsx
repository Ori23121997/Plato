import { router } from 'expo-router';
import { Alert } from 'react-native';

import { SettingsGroup, SettingsRow } from '@/src/components/SettingsList';
import { Button, Screen } from '@/src/components/ui';
import { deleteAccount, signOut } from '@/src/features/auth/api';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { he } from '@/src/strings/he';

export default function AccountSettings() {
  const { session } = useAuth();
  const email = session?.user.email;

  const confirmDelete = () =>
    Alert.alert(he.profile.deleteAccount, he.profile.deleteAccountConfirm, [
      { text: he.common.cancel, style: 'cancel' },
      {
        text: he.common.delete,
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteAccount();
          } catch (e) {
            Alert.alert(he.common.error, e instanceof Error ? e.message : String(e));
          }
        },
      },
    ]);

  return (
    <Screen edges={[]}>
      <SettingsGroup>
        <SettingsRow label={he.profile.editProfile} onPress={() => router.push('/edit-profile')} />
        <SettingsRow label={he.settings.changeEmail} value={email} onPress={() => router.push('/settings/change-email')} />
        <SettingsRow label={he.settings.changePassword} onPress={() => router.push('/settings/change-password')} />
      </SettingsGroup>

      <SettingsGroup>
        <SettingsRow label={he.auth.signOut} onPress={signOut} />
      </SettingsGroup>

      <Button variant="destructive" title={he.profile.deleteAccount} onPress={confirmDelete} />
    </Screen>
  );
}
