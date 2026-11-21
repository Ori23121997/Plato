import { ReactNode, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, font, radius, spacing } from '../theme';
import { RaccoonLogo } from './RaccoonLogo';

// ---------- Text ----------
export function T({
  children,
  variant = 'body',
  muted,
  style,
  center,
  numberOfLines,
}: {
  children: ReactNode;
  variant?: keyof typeof font;
  muted?: boolean;
  center?: boolean;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
}) {
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[
        font[variant],
        { color: muted ? colors.textMuted : colors.text, textAlign: center ? 'center' : 'left' },
        style,
      ]}>
      {children}
    </Text>
  );
}

// ---------- Screen ----------
export function Screen({
  children,
  scroll = true,
  edges = ['top'],
  style,
}: {
  children: ReactNode;
  scroll?: boolean;
  edges?: ('top' | 'bottom')[];
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <SafeAreaView edges={edges} style={styles.screen}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[styles.screenContent, style]}
          keyboardShouldPersistTaps="handled"
          // iOS 26 lays screens out under the native header; let UIKit inset the content by whatever
          // actually overlaps it (header, status bar). It's 0 when something already padded us.
          contentInsetAdjustmentBehavior="automatic"
          // keep the focused field above the keyboard
          automaticallyAdjustKeyboardInsets>
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.screenContent, { flex: 1 }, style]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

// ---------- Button ----------
type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'destructive';
export function Button({
  title,
  onPress,
  variant = 'primary',
  loading,
  disabled,
  icon,
  style,
  small,
}: {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
}) {
  const v = buttonVariants[variant];
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        small && styles.buttonSmall,
        { backgroundColor: v.bg, borderColor: v.border },
        pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
        disabled && { opacity: 0.4 },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={v.fg} />
      ) : (
        <View style={[styles.row, { maxWidth: '100%' }]}>
          {icon}
          {/* shrink + wrap so long titles never push past the screen edge */}
          <Text style={[small ? font.body : font.bodyBold, { color: v.fg, flexShrink: 1, textAlign: 'center' }]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

const buttonVariants: Record<ButtonVariant, { bg: string; fg: string; border: string }> = {
  primary: { bg: colors.primary, fg: colors.onPrimary, border: colors.primary },
  secondary: { bg: colors.surfaceRaised, fg: colors.text, border: colors.border },
  ghost: { bg: 'transparent', fg: colors.primary, border: 'transparent' },
  danger: { bg: 'transparent', fg: colors.danger, border: colors.danger },
  destructive: { bg: colors.danger, fg: colors.onPrimary, border: colors.danger },
};

// ---------- Field ----------
/**
 * Hebrew (right-aligned, RTL) by default — see `styles.input`.
 * `ltr`: for emails/usernames/passwords, so typing in RTL mode doesn't inject bidi marks.
 */
export function Field({
  label,
  error,
  hint,
  ltr,
  ...props
}: TextInputProps & { label?: string; error?: string; hint?: string; ltr?: boolean }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: spacing.xs }}>
      {label ? <T variant="bodyBold">{label}</T> : null}
      <TextInput
        placeholderTextColor={colors.placeholder}
        keyboardAppearance="dark"
        selectionColor={colors.primary}
        {...props}
        onFocus={(e) => {
          setFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          props.onBlur?.(e);
        }}
        style={[
          styles.input,
          focused && { borderColor: colors.primary },
          error ? { borderColor: colors.danger } : null,
          props.multiline && { minHeight: 80 },
          ltr && { writingDirection: 'ltr', textAlign: 'left' }, // physical left: TextInput alignment isn't RTL-flipped
          props.style,
        ]}
      />
      {error ? (
        <T variant="small" style={{ color: colors.danger }}>
          {error}
        </T>
      ) : hint ? (
        <T variant="small" muted>
          {hint}
        </T>
      ) : null}
    </View>
  );
}

// ---------- Card ----------
export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  if (onPress)
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.85, transform: [{ scale: 0.99 }] }, style]}>
        {children}
      </Pressable>
    );
  return <View style={[styles.card, style]}>{children}</View>;
}

// ---------- Chips (single select) ----------
export function Chips<K extends string>({
  options,
  value,
  onChange,
  allowNone,
}: {
  options: { key: K; label: string }[];
  value: K | null | undefined;
  onChange: (k: K | null) => void;
  allowNone?: boolean;
}) {
  return (
    <View style={styles.chips}>
      {options.map((o) => {
        const active = o.key === value;
        return (
          <Pressable
            key={o.key}
            onPress={() => onChange(active && allowNone ? null : o.key)}
            style={[styles.chip, active && styles.chipActive]}>
            <Text style={[font.small, { color: active ? colors.onPrimary : colors.text, fontWeight: '600' }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// ---------- Number stepper ----------
export function Stepper({
  value,
  onChange,
  step = 1,
  min = 0,
  max = 9999,
  suffix,
  allowEmpty,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
  step?: number;
  min?: number;
  max?: number;
  suffix?: string;
  allowEmpty?: boolean;
}) {
  const clamp = (n: number) => Math.min(max, Math.max(min, Math.round(n * 100) / 100));
  return (
    <View style={styles.stepper}>
      <Pressable hitSlop={8} style={styles.stepBtn} onPress={() => onChange(clamp((value ?? 0) - step))}>
        <Text style={styles.stepTxt}>−</Text>
      </Pressable>
      <TextInput
        value={value == null ? '' : String(value)}
        onChangeText={(t) => {
          const clean = t.replace(',', '.').replace(/[^0-9.]/g, '');
          if (clean === '') return onChange(allowEmpty ? null : min);
          const n = Number(clean);
          if (!Number.isNaN(n)) onChange(Math.min(max, n));
        }}
        keyboardType="decimal-pad"
        placeholder="-"
        placeholderTextColor={colors.placeholder}
        keyboardAppearance="dark"
        selectionColor={colors.primary}
        style={styles.stepInput}
      />
      {suffix ? <T variant="small" muted>{suffix}</T> : null}
      <Pressable hitSlop={8} style={styles.stepBtn} onPress={() => onChange(clamp((value ?? 0) + step))}>
        <Text style={styles.stepTxt}>+</Text>
      </Pressable>
    </View>
  );
}

// ---------- misc ----------
export function Section({ title, children, right }: { title: string; children: ReactNode; right?: ReactNode }) {
  return (
    <View style={{ gap: spacing.sm }}>
      <View style={[styles.row, { justifyContent: 'space-between' }]}>
        <T variant="h2" style={{ flexShrink: 1 }}>
          {title}
        </T>
        {right}
      </View>
      {children}
    </View>
  );
}

export function Empty({ text, children }: { text: string; children?: ReactNode }) {
  return (
    <View style={{ alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.xxl }}>
      <RaccoonLogo size={72} />
      <T muted center>
        {text}
      </T>
      {children}
    </View>
  );
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  screenContent: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl * 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  button: {
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  buttonSmall: { minHeight: 38, paddingHorizontal: spacing.md },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.surfaceRaised,
    // iOS TextInput is NOT told about RTL layout (unlike <Text>), so left/right here are physical.
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceRaised,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepTxt: { color: colors.primary, fontSize: 20, fontWeight: '700', lineHeight: 22 },
  stepInput: {
    minWidth: 48,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
    paddingVertical: 4,
    borderBottomWidth: 1.5,
    borderColor: colors.border,
  },
});
