import { OptionPicker } from '@/src/components/SettingsList';
import { Screen } from '@/src/components/ui';
import { goalOptions } from '@/src/features/settings/options';
import { useData } from '@/src/stores/data';

export default function GoalSetting() {
  const goal = useData((s) => s.profile?.goal);
  return (
    <Screen edges={[]}>
      <OptionPicker options={goalOptions} value={goal} onSelect={(k) => useData.getState().updateProfile({ goal: k })} />
    </Screen>
  );
}
