import { OptionPicker } from '@/src/components/SettingsList';
import { Screen } from '@/src/components/ui';
import { levelOptions } from '@/src/features/settings/options';
import { useData } from '@/src/stores/data';

export default function LevelSetting() {
  const level = useData((s) => s.profile?.level);
  return (
    <Screen edges={[]}>
      <OptionPicker options={levelOptions} value={level} onSelect={(k) => useData.getState().updateProfile({ level: k })} />
    </Screen>
  );
}
