import { router } from 'expo-router';
import { View } from 'react-native';

import { PlatoLogo } from '@/src/components/PlatoLogo';
import { SettingsGroup, SettingsRow } from '@/src/components/SettingsList';
import { Screen, T } from '@/src/components/ui';
import { APP_VERSION } from '@/src/lib/app';
import { tr } from '@/src/strings';
import { spacing } from '@/src/theme';

export default function About() {
  return (
    <Screen edges={[]}>
      <View style={{ alignItems: 'center', gap: spacing.xs }}>
        <PlatoLogo size={96} />
        <T variant="title">{tr.appName}</T>
        <T muted>{`${tr.about.version} ${APP_VERSION}`}</T>
      </View>
      <T muted center>
        {tr.tagline}
      </T>
      <T>{tr.about.body}</T>
      <SettingsGroup>
        <SettingsRow label={tr.menu.privacy} onPress={() => router.push('/settings/privacy')} />
        <SettingsRow label={tr.menu.contact} onPress={() => router.push('/settings/contact')} />
      </SettingsGroup>
    </Screen>
  );
}
