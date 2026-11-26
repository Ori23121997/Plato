import { router } from 'expo-router';
import { Linking, View } from 'react-native';

import { PlatoLogo } from '@/src/components/PlatoLogo';
import { SettingsGroup, SettingsRow } from '@/src/components/SettingsList';
import { Screen, T } from '@/src/components/ui';
import { APP_VERSION, SUPPORT_URL } from '@/src/lib/app';
import { openPolicy } from '@/src/lib/openPolicy';
import { he } from '@/src/strings/he';
import { spacing } from '@/src/theme';

export default function About() {
  return (
    <Screen edges={[]}>
      <View style={{ alignItems: 'center', gap: spacing.xs }}>
        <PlatoLogo size={96} />
        <T variant="title">{he.appName}</T>
        <T muted>{`${he.about.version} ${APP_VERSION}`}</T>
      </View>
      <T muted center>
        {he.tagline}
      </T>
      <T>{he.about.body}</T>
      <SettingsGroup>
        <SettingsRow label={he.menu.privacy} onPress={() => void openPolicy('privacy')} />
        <SettingsRow label={he.menu.terms} onPress={() => void openPolicy('terms')} />
        <SettingsRow label={he.about.website} onPress={() => void Linking.openURL(SUPPORT_URL)} />
        <SettingsRow label={he.menu.contact} onPress={() => router.push('/settings/contact')} />
      </SettingsGroup>
    </Screen>
  );
}
