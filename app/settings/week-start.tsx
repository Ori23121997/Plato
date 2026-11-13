import { OptionPicker } from '@/src/components/SettingsList';
import { Screen } from '@/src/components/ui';
import { dayOptions } from '@/src/features/settings/options';
import { useSettings, WeekDay } from '@/src/stores/settings';

export default function WeekStartSetting() {
  const weekStart = useSettings((s) => s.weekStart);
  return (
    <Screen edges={[]}>
      <OptionPicker
        options={dayOptions}
        value={String(weekStart)}
        onSelect={(k) => useSettings.getState().setWeekStart(Number(k) as WeekDay)}
      />
    </Screen>
  );
}
