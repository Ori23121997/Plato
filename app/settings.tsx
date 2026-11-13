import { router } from 'expo-router';
import { Alert } from 'react-native';

import { Button, Screen } from '@/src/components/ui';
import { deleteAccount, signOut } from '@/src/features/auth/api';
import { he } from '@/src/strings/he';

export default function Settings() {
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
    <Screen>
      <Button variant="secondary" title={he.profile.editProfile} onPress={() => router.push('/edit-profile')} />
      <Button variant="secondary" title={he.auth.signOut} onPress={signOut} />
      <Button variant="danger" title={he.profile.deleteAccount} onPress={confirmDelete} />
    </Screen>
  );
}
