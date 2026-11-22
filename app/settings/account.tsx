import { router } from 'expo-router';
import { Alert } from 'react-native';

import { SettingsGroup, SettingsRow } from '@/src/components/SettingsList';
import { Button, Screen } from '@/src/components/ui';
import { deleteAccount, signOut } from '@/src/features/auth/api';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { tr } from '@/src/strings';

export default function AccountSettings() {
  const { session } = useAuth();
  const email = session?.user.email;

  const confirmDelete = () =>
    Alert.alert(tr.profile.deleteAccount, tr.profile.deleteAccountConfirm, [
      { text: tr.common.cancel, style: 'cancel' },
      {
        text: tr.common.delete,
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteAccount();
          } catch (e) {
            Alert.alert(tr.common.error, e instanceof Error ? e.message : String(e));
          }
        },
      },
    ]);

  return (
    <Screen edges={[]}>
      <SettingsGroup>
        <SettingsRow label={tr.profile.editProfile} onPress={() => router.push('/edit-profile')} />
        <SettingsRow label={tr.settings.changeEmail} value={email} onPress={() => router.push('/settings/change-email')} />
        <SettingsRow label={tr.settings.changePassword} onPress={() => router.push('/settings/change-password')} />
      </SettingsGroup>

      <SettingsGroup>
        <SettingsRow label={tr.auth.signOut} onPress={signOut} />
      </SettingsGroup>

      <Button variant="destructive" title={tr.profile.deleteAccount} onPress={confirmDelete} />
    </Screen>
  );
}
