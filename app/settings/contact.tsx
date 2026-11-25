import { Alert, Linking, Platform } from 'react-native';

import { SettingsGroup, SettingsRow } from '@/src/components/SettingsList';
import { Screen, T } from '@/src/components/ui';
import { APP_VERSION, SUPPORT_EMAIL } from '@/src/lib/app';
import { he } from '@/src/strings/he';

/** Opens the mail app with the subject filled in, plus app/OS version to help with bug reports. */
async function writeTo(subject: string) {
  const body = `\n\n\n—\nPlato ${APP_VERSION} · ${Platform.OS} ${Platform.Version}`;
  const url = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`Plato: ${subject}`)}&body=${encodeURIComponent(body)}`;
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert(he.menu.contact, `${he.contact.noMailApp}\n${SUPPORT_EMAIL}`);
  }
}

export default function Contact() {
  const c = he.contact;
  return (
    <Screen edges={[]}>
      <T muted>{c.intro}</T>
      <SettingsGroup footer={`${c.emailLabel} ${SUPPORT_EMAIL}`}>
        <SettingsRow label={c.question} onPress={() => void writeTo(c.question)} />
        <SettingsRow label={c.bug} onPress={() => void writeTo(c.bug)} />
        <SettingsRow label={c.feature} onPress={() => void writeTo(c.feature)} />
      </SettingsGroup>
    </Screen>
  );
}
