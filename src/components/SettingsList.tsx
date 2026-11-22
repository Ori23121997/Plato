import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Children, Fragment, ReactNode } from 'react';
import { Pressable, Switch, View } from 'react-native';

import { isRTL } from '../strings';
import { colors, radius, spacing } from '../theme';
import { T } from './ui';

/** A rounded block of rows with hairline separators (iOS Settings style), with an optional small heading. */
export function SettingsGroup({ children, title, footer }: { children: ReactNode; title?: string; footer?: string }) {
  const rows = Children.toArray(children).filter(Boolean);
  return (
    <View style={{ gap: spacing.xs }}>
      {title ? (
        <T variant="small" muted style={{ paddingHorizontal: spacing.lg }}>
          {title}
        </T>
      ) : null}
      <View style={{ backgroundColor: colors.surface, borderRadius: radius.lg, overflow: 'hidden' }}>
        {rows.map((row, i) => (
          <Fragment key={i}>
            {i > 0 ? <View style={{ height: 1, backgroundColor: colors.border, marginStart: spacing.lg }} /> : null}
            {row}
          </Fragment>
        ))}
      </View>
      {footer ? (
        <T variant="small" muted style={{ paddingHorizontal: spacing.lg }}>
          {footer}
        </T>
      ) : null}
    </View>
  );
}

/** One tappable row: label at the start, current value + chevron (or a checkmark) at the end. */
export function SettingsRow({
  label,
  value,
  onPress,
  selected,
  destructive,
}: {
  label: string;
  value?: string;
  onPress: () => void;
  /** Picker rows: show a checkmark instead of a chevron. */
  selected?: boolean;
  destructive?: boolean;
}) {
  const isPicker = selected !== undefined;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={isPicker ? { selected } : undefined}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        minHeight: 52,
        paddingHorizontal: spacing.lg,
        backgroundColor: pressed ? colors.surfaceRaised : 'transparent',
      })}>
      <T style={{ flex: 1, color: destructive ? colors.danger : colors.text }}>{label}</T>
      {/* long values (e.g. an email) truncate instead of squeezing the label off-screen */}
      {value ? (
        <T muted numberOfLines={1} style={{ flexShrink: 1, maxWidth: '55%' }}>
          {value}
        </T>
      ) : null}
      {isPicker ? (
        selected ? (
          <SymbolView name={{ ios: 'checkmark', android: 'check', web: 'check' }} tintColor={colors.primaryText} size={18} />
        ) : null
      ) : destructive ? null : (
        // "Forward" points left in Hebrew (RTL) and right in English.
        <SymbolView
          name={isRTL ? { ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' } : { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
          tintColor={colors.textMuted}
          size={16}
        />
      )}
    </Pressable>
  );
}

/** A row with an on/off switch at the end (toggles in place, no navigation). */
export function SettingsSwitchRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 52, paddingHorizontal: spacing.lg }}>
      <T style={{ flex: 1 }}>{label}</T>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: colors.primary, false: colors.surfaceRaised }} accessibilityLabel={label} />
    </View>
  );
}

/** Single-choice list; picking an option saves it and returns to the previous screen. */
export function OptionPicker<K extends string>({
  options,
  value,
  onSelect,
  footer,
}: {
  options: { key: K; label: string }[];
  value: K | null | undefined;
  onSelect: (k: K) => void;
  footer?: string;
}) {
  return (
    <SettingsGroup footer={footer}>
      {options.map((o) => (
        <SettingsRow
          key={o.key}
          label={o.label}
          selected={o.key === value}
          onPress={() => {
            onSelect(o.key);
            router.back();
          }}
        />
      ))}
    </SettingsGroup>
  );
}
