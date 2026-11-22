import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, View } from 'react-native';

import { locale, tr } from '../strings';
import { colors, radius, spacing } from '../theme';
import { Button, T } from './ui';

const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromIso = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

/** Birth-date picker. Value is a "YYYY-MM-DD" string. */
export function DateField({
  label,
  value,
  onChange,
  error,
}: {
  label: string;
  value: string | null;
  onChange: (v: string) => void;
  error?: string;
}) {
  const [open, setOpen] = useState(false);
  const date = value ? fromIso(value) : new Date(2000, 0, 1);

  return (
    <View style={{ gap: spacing.xs }}>
      <T variant="bodyBold">{label}</T>
      <Pressable
        onPress={() => setOpen((o) => !o)}
        style={{
          borderWidth: 1,
          borderColor: error ? colors.danger : open ? colors.primary : colors.border,
          backgroundColor: colors.surfaceRaised,
          borderRadius: radius.md,
          padding: spacing.md,
        }}>
        <T muted={!value}>{value ? date.toLocaleDateString(locale) : tr.common.pickDate}</T>
      </Pressable>
      {open ? (
        <View>
          <DateTimePicker
            value={date}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            maximumDate={new Date()}
            minimumDate={new Date(1920, 0, 1)}
            locale={locale}
            themeVariant="dark"
            accentColor={colors.primaryText}
            onChange={(e, d) => {
              if (Platform.OS !== 'ios') setOpen(false);
              if (e.type === 'set' || Platform.OS === 'ios') if (d) onChange(toIso(d));
            }}
          />
          {Platform.OS === 'ios' ? (
            <Button small variant="ghost" title={tr.common.done} onPress={() => setOpen(false)} />
          ) : null}
        </View>
      ) : null}
      {error ? (
        <T variant="small" style={{ color: colors.danger }}>
          {error}
        </T>
      ) : null}
    </View>
  );
}
