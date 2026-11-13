import { OptionPicker } from '@/src/components/SettingsList';
import { Screen } from '@/src/components/ui';
import { keepAwakeOptions } from '@/src/features/settings/options';
import { useSettings } from '@/src/stores/settings';
import { he } from '@/src/strings/he';

export default function KeepAwakeSetting() {
  const keepAwake = useSettings((s) => s.keepAwake);
  return (
    <Screen edges={[]}>
      <OptionPicker
        options={keepAwakeOptions}
        value={keepAwake ? 'on' : 'off'}
        onSelect={(k) => useSettings.getState().setKeepAwake(k === 'on')}
        footer={he.settings.keepAwakeHint}
      />
    </Screen>
  );
}
