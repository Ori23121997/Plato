import { View } from 'react-native';

import { Screen, Segmented, T } from '@/src/components/ui';
import { DistanceUnit, LengthUnit, Units, useSettings } from '@/src/stores/settings';
import { he } from '@/src/strings/he';
import { spacing } from '@/src/theme';

const weightOptions: { key: Units; label: string }[] = [
  { key: 'metric', label: 'kg' },
  { key: 'imperial', label: 'lb' },
];
const lengthOptions: { key: LengthUnit; label: string }[] = [
  { key: 'cm', label: 'cm' },
  { key: 'in', label: 'in' },
];
const distanceOptions: { key: DistanceUnit; label: string }[] = [
  { key: 'km', label: 'km' },
  { key: 'mi', label: 'mi' },
];

// Unit symbols are written in English on purpose (the user asked), like kg / lb on gym plates.
/** One segmented control per kind of unit. Data is always stored in kg / cm; this only changes the display. */
export default function UnitsSetting() {
  const units = useSettings((s) => s.units);
  const lengthUnit = useSettings((s) => s.lengthUnit);
  const distanceUnit = useSettings((s) => s.distanceUnit);
  return (
    <Screen edges={[]}>
      <View style={{ gap: spacing.sm }}>
        <T muted>{he.menu.unitsWeight}</T>
        <Segmented options={weightOptions} value={units} onChange={useSettings.getState().setUnits} />
      </View>
      <View style={{ gap: spacing.sm }}>
        <T muted>{he.menu.unitsDistance}</T>
        <Segmented options={distanceOptions} value={distanceUnit} onChange={useSettings.getState().setDistanceUnit} />
      </View>
      <View style={{ gap: spacing.sm }}>
        <T muted>{he.menu.unitsBody}</T>
        <Segmented options={lengthOptions} value={lengthUnit} onChange={useSettings.getState().setLengthUnit} />
      </View>
    </Screen>
  );
}
