import { OptionPicker } from '@/src/components/SettingsList';
import { Screen } from '@/src/components/ui';
import { Units, useSettings } from '@/src/stores/settings';
import { he } from '@/src/strings/he';

const options: { key: Units; label: string }[] = [
  { key: 'metric', label: he.menu.unitsMetric },
  { key: 'imperial', label: he.menu.unitsImperial },
];

export default function UnitsSetting() {
  const units = useSettings((s) => s.units);
  return (
    <Screen edges={[]}>
      <OptionPicker options={options} value={units} onSelect={useSettings.getState().setUnits} footer={he.menu.unitsHint} />
    </Screen>
  );
}
