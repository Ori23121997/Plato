import { router } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { SettingsGroup, SettingsRow } from '@/src/components/SettingsList';
import { Button, Screen } from '@/src/components/ui';
import { deleteAccount, signOut, unsyncedItemsAfterSync } from '@/src/features/auth/api';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { he } from '@/src/strings/he';

export default function AccountSettings() {
  const { session } = useAuth();
  const email = session?.user.email;
  const [signingOut, setSigningOut] = useState(false);

  // Signing out clears the phone's copy of the data: first try to send what's waiting, and if some of it
  // still hasn't reached the server (offline, or rejected), ask before deleting it.
  const confirmSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      const unsynced = await unsyncedItemsAfterSync();
      if (unsynced === 0) {
        await signOut();
        return;
      }
      Alert.alert(he.auth.signOutUnsyncedTitle, he.auth.signOutUnsyncedBody(unsynced), [
        { text: he.common.cancel, style: 'cancel' },
        { text: he.auth.signOutAnyway, style: 'destructive', onPress: () => void signOut() },
      ]);
    } finally {
      setSigningOut(false);
    }
  };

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
        <SettingsRow label={he.auth.signOut} onPress={() => void confirmSignOut()} />
      </SettingsGroup>

      <Button variant="destructive" title={he.profile.deleteAccount} onPress={confirmDelete} />
    </Screen>
  );
}
