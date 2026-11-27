import { router } from 'expo-router';

import { SettingsGroup, SettingsRow, SettingsSwitchRow } from '@/src/components/SettingsList';
import { Screen } from '@/src/components/ui';
import { useData } from '@/src/stores/data';
import { useSettings } from '@/src/stores/settings';
import { openPolicy } from '@/src/lib/openPolicy';
import { he } from '@/src/strings/he';

export default function Settings() {
  const profile = useData((s) => s.profile);
  const { keepAwake, setKeepAwake, units, lengthUnit, distanceUnit } = useSettings();
  const s = he.settings;
  const m = he.menu;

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

      <SettingsGroup title={m.preferences} footer={s.keepAwakeHint}>
        <SettingsRow
          label={m.units}
          value={`${units === 'imperial' ? 'lb' : 'kg'} · ${distanceUnit} · ${lengthUnit}`}
          onPress={() => router.push('/settings/units')}
        />
        <SettingsSwitchRow label={s.keepAwake} value={keepAwake} onChange={setKeepAwake} />
      </SettingsGroup>

      <SettingsGroup title={m.dataPrivacy}>
        <SettingsRow label={m.exportData} onPress={() => router.push('/settings/export')} />
        <SettingsRow label={m.privacy} onPress={() => void openPolicy('privacy')} />
        <SettingsRow label={m.terms} onPress={() => void openPolicy('terms')} />
      </SettingsGroup>

      <SettingsGroup title={m.help}>
        <SettingsRow label={m.faq} onPress={() => router.push('/settings/faq')} />
        <SettingsRow label={m.guide} onPress={() => router.push('/settings/guide')} />
        <SettingsRow label={m.feedback} onPress={() => router.push('/settings/feedback')} />
        <SettingsRow label={m.contact} onPress={() => router.push('/settings/contact')} />
        <SettingsRow label={m.about} onPress={() => router.push('/settings/about')} />
      </SettingsGroup>

      <SettingsGroup>
        <SettingsRow label={s.account} onPress={() => router.push('/settings/account')} />
      </SettingsGroup>
    </Screen>
  );
}
