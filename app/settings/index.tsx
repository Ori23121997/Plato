import { router } from 'expo-router';

import { SettingsGroup, SettingsRow, SettingsSwitchRow } from '@/src/components/SettingsList';
import { Screen } from '@/src/components/ui';
import { useData } from '@/src/stores/data';
import { useSettings } from '@/src/stores/settings';
import { tr } from '@/src/strings';

export default function Settings() {
  const profile = useData((s) => s.profile);
  const { weekStart, keepAwake, setKeepAwake, units } = useSettings();
  const s = tr.settings;
  const m = tr.menu;

  if (!profile) return null;

  return (
    <Screen edges={[]}>
      <SettingsGroup>
        <SettingsRow
          label={s.level}
          value={profile.level ? tr.level[profile.level] : s.notSet}
          onPress={() => router.push('/settings/level')}
        />
        <SettingsRow
          label={s.goal}
          value={profile.goal ? tr.goal[profile.goal] : s.notSet}
          onPress={() => router.push('/settings/goal')}
        />
      </SettingsGroup>

      <SettingsGroup title={m.preferences} footer={s.keepAwakeHint}>
        <SettingsRow
          label={m.units}
          value={units === 'imperial' ? m.unitsShortImperial : m.unitsShortMetric}
          onPress={() => router.push('/settings/units')}
        />
        <SettingsRow label={m.language} value={m.languageName} onPress={() => router.push('/settings/language')} />
        <SettingsRow label={s.weekStart} value={tr.weekDay[weekStart]} onPress={() => router.push('/settings/week-start')} />
        <SettingsSwitchRow label={s.keepAwake} value={keepAwake} onChange={setKeepAwake} />
      </SettingsGroup>

      <SettingsGroup title={m.dataPrivacy}>
        <SettingsRow label={m.exportData} onPress={() => router.push('/settings/export')} />
        <SettingsRow label={m.privacy} onPress={() => router.push('/settings/privacy')} />
      </SettingsGroup>

      <SettingsGroup title={m.help}>
        <SettingsRow label={m.faq} onPress={() => router.push('/settings/faq')} />
        <SettingsRow label={m.guide} onPress={() => router.push('/settings/guide')} />
        <SettingsRow label={m.contact} onPress={() => router.push('/settings/contact')} />
        <SettingsRow label={m.about} onPress={() => router.push('/settings/about')} />
      </SettingsGroup>

      <SettingsGroup>
        <SettingsRow label={s.account} onPress={() => router.push('/settings/account')} />
      </SettingsGroup>
    </Screen>
  );
}
