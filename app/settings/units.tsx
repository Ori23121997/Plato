import { View } from 'react-native';

import { Screen, Segmented, T } from '@/src/components/ui';
import { LengthUnit, Units, useSettings } from '@/src/stores/settings';
import { he } from '@/src/strings/he';
import { spacing } from '@/src/theme';

const weightOptions: { key: Units; label: string }[] = [
  { key: 'metric', label: he.common.kg },
  { key: 'imperial', label: he.common.lb },
];
const lengthOptions: { key: LengthUnit; label: string }[] = [
  { key: 'cm', label: he.common.cm },
  { key: 'in', label: he.common.inch },
];

/** One segmented control per kind of unit. Data is always stored in kg / cm; this only changes the display. */
export default function UnitsSetting() {
  const units = useSettings((s) => s.units);
  const lengthUnit = useSettings((s) => s.lengthUnit);
  return (
    <Screen edges={[]}>
      <View style={{ gap: spacing.sm }}>
        <T muted>{he.menu.unitsWeight}</T>
        <Segmented options={weightOptions} value={units} onChange={useSettings.getState().setUnits} />
      </View>
      <View style={{ gap: spacing.sm }}>
        <T muted>{he.menu.unitsBody}</T>
        <Segmented options={lengthOptions} value={lengthUnit} onChange={useSettings.getState().setLengthUnit} />
      </View>
    </Screen>
  );
}
