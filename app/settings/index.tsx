import { router } from 'expo-router';

import { SettingsGroup, SettingsRow, SettingsSwitchRow } from '@/src/components/SettingsList';
import { Screen } from '@/src/components/ui';
import { useData } from '@/src/stores/data';
import { useSettings } from '@/src/stores/settings';
import { he } from '@/src/strings/he';

export default function Settings() {
  const profile = useData((s) => s.profile);
  const { weekStart, keepAwake, setKeepAwake } = useSettings();
  const s = he.settings;

  if (!profile) return null;

  return (
    <Screen edges={[]}>
      <SettingsGroup>
        <SettingsRow
          label={s.level}
          value={profile.level ? he.level[profile.level] : s.notSet}
          onPress={() => router.push('/settings/level')}
        />
        <SettingsRow
          label={s.goal}
          value={profile.goal ? he.goal[profile.goal] : s.notSet}
          onPress={() => router.push('/settings/goal')}
        />
      </SettingsGroup>

      <SettingsGroup footer={s.keepAwakeHint}>
        <SettingsRow label={s.weekStart} value={he.weekDay[weekStart]} onPress={() => router.push('/settings/week-start')} />
        <SettingsSwitchRow label={s.keepAwake} value={keepAwake} onChange={setKeepAwake} />
      </SettingsGroup>

      <SettingsGroup>
        <SettingsRow label={s.account} onPress={() => router.push('/settings/account')} />
      </SettingsGroup>
    </Screen>
  );
}
