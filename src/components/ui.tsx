import { HeaderHeightContext } from 'expo-router/react-navigation';
import { ComponentRef, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, font, MAX_FONT_SCALE, radius, spacing } from '../theme';
import { he } from '../strings/he';
import { Icon, IconName } from './Icon';
import { PlatoLogo } from './PlatoLogo';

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
      maxFontSizeMultiplier={MAX_FONT_SCALE}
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
const IOS_26_OR_LATER = Platform.OS === 'ios' && parseInt(String(Platform.Version), 10) >= 26;

/**
 * How far the native header actually covers the top of this screen's content, measured.
 *
 * On iOS 26 a stack screen may be laid out *under* its navigation bar, or react-native-screens may
 * already have pushed it below the bar; which one happens has differed between screens, so we
 * measure: overlap = header bottom − where our view starts on screen. We pad by that with plain
 * layout padding, never `contentInsetAdjustmentBehavior="automatic"` (UIKit applies that after the
 * screen appears without moving the scroll position, leaving the top under the header until you
 * scroll). Attach `ref` and `onLayout` to the screen's root view. 0 for screens without a header.
 */
export function useHeaderOverlap() {
  const headerHeight = useContext(HeaderHeightContext) ?? 0;
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [overlap, setOverlap] = useState(0);

  const measure = useCallback(() => {
    if (!IOS_26_OR_LATER || !headerHeight) return setOverlap(0);
    ref.current?.measureInWindow((_x: number, y: number) => setOverlap(Math.max(0, Math.round(headerHeight - y))));
  }, [headerHeight]);

  // onLayout measures on mount; measure again once open/slide animations have settled (a sheet
  // measures low while it slides up) and whenever the header height changes.
  useEffect(() => {
    const t = setTimeout(measure, 450);
    return () => clearTimeout(t);
  }, [measure]);

  return { overlap, ref, onLayout: measure };
}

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
  const { overlap, ref, onLayout } = useHeaderOverlap();
  const headerPad = overlap ? { paddingTop: spacing.lg + overlap } : null;
  // Padding from the known insets, not <SafeAreaView>: that one can fail to find its provider inside
  // modals and then pads nothing.
  const insets = useSafeAreaInsets();
  const safePad = {
    paddingTop: edges.includes('top') ? insets.top : 0,
    paddingBottom: edges.includes('bottom') ? insets.bottom : 0,
  };
  return (
    <View ref={ref} onLayout={onLayout} style={[styles.screen, safePad]}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[styles.screenContent, style, headerPad]}
          scrollIndicatorInsets={{ top: overlap }}
          keyboardShouldPersistTaps="handled"
          // insets are handled by our own padding (see useHeaderOverlap); never let UIKit add more
          contentInsetAdjustmentBehavior="never"
          // keep the focused field above the keyboard
          automaticallyAdjustKeyboardInsets>
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.screenContent, { flex: 1 }, style, headerPad]}>{children}</View>
      )}
    </View>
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
  /** Shown before the title, tinted like the text. */
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
}) {
  const v = buttonVariants[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }}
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
          {icon ? <Icon name={icon} color={v.fg} size={small ? 14 : 16} /> : null}
          {/* shrink + wrap so long titles never push past the screen edge */}
          <Text
            maxFontSizeMultiplier={MAX_FONT_SCALE}
            style={[small ? font.body : font.bodyBold, { color: v.fg, flexShrink: 1, textAlign: 'center' }]}>
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

// ---------- IconButton ----------
/** Icon-only button. `label` is required: it's what VoiceOver reads, since there's no visible text. */
export function IconButton({
  icon,
  label,
  onPress,
  disabled,
  color = colors.text,
  size = 20,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  color?: string;
  size?: number;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      hitSlop={8}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        width: 36,
        height: 36,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 18,
        opacity: disabled ? 0.25 : pressed ? 0.6 : 1,
      })}>
      <Icon name={icon} color={color} size={size} />
    </Pressable>
  );
}

const buttonVariants: Record<ButtonVariant, { bg: string; fg: string; border: string }> = {
  primary: { bg: colors.primary, fg: colors.onPrimary, border: colors.primary },
  secondary: { bg: colors.surfaceRaised, fg: colors.text, border: colors.border },
  ghost: { bg: 'transparent', fg: colors.primaryText, border: 'transparent' },
  danger: { bg: 'transparent', fg: colors.danger, border: colors.danger },
  destructive: { bg: colors.danger, fg: colors.onDanger, border: colors.danger },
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
        selectionColor={colors.primaryText}
        maxFontSizeMultiplier={MAX_FONT_SCALE}
        accessibilityLabel={label ?? props.placeholder}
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
export function Card({
  children,
  style,
  onPress,
  accessibilityLabel,
  selected,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  accessibilityLabel?: string;
  /** set on cards in a select mode, so VoiceOver reads them as selected or not */
  selected?: boolean;
}) {
  if (onPress)
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} accessibilityState={selected === undefined ? undefined : { selected }} onPress={onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.85, transform: [{ scale: 0.99 }] }, style]}>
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
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(active && allowNone ? null : o.key)}
            style={[styles.chip, active && styles.chipActive]}>
            <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={[font.small,{ color: active ? colors.onPrimary : colors.text, fontWeight: '600' }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// ---------- Toggle (on/off switch) ----------
/**
 * Use this instead of a bare <Switch>. Under forced RTL (Expo Go) iOS draws the native switch off its frame,
 * shifted and cut at the edge; a fixed-size LTR box keeps it exactly in its slot.
 */
export function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <View style={{ width: 51, height: 31, direction: 'ltr', justifyContent: 'center', alignItems: 'center' }}>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: colors.primary, false: colors.surfaceRaised }}
        accessibilityLabel={label}
      />
    </View>
  );
}

// ---------- Segmented control (one of 2–3 short options, full width) ----------
export function Segmented<K extends string>({
  options,
  value,
  onChange,
}: {
  options: { key: K; label: string }[];
  value: K;
  onChange: (k: K) => void;
}) {
  return (
    <View accessibilityRole="radiogroup" style={styles.segmented}>
      {options.map((o) => {
        const active = o.key === value;
        return (
          <Pressable
            key={o.key}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(o.key)}
            style={[styles.segment, active && styles.segmentActive]}>
            <Text
              maxFontSizeMultiplier={MAX_FONT_SCALE}
              numberOfLines={1}
              style={[font.bodyBold, { color: active ? colors.onPrimary : colors.text, textAlign: 'center' }]}>
              {o.label}
            </Text>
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
      <Pressable
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={`${he.a11y.decrease}${suffix ? ` ${suffix}` : ''}`}
        style={styles.stepBtn}
        onPress={() => onChange(clamp((value ?? 0) - step))}>
        <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.stepTxt}>−</Text>
      </Pressable>
      <TextInput
        maxFontSizeMultiplier={MAX_FONT_SCALE}
        accessibilityLabel={suffix}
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
        selectionColor={colors.primaryText}
        style={styles.stepInput}
      />
      {suffix ? <T variant="small" muted>{suffix}</T> : null}
      <Pressable
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={`${he.a11y.increase}${suffix ? ` ${suffix}` : ''}`}
        style={styles.stepBtn}
        onPress={() => onChange(clamp((value ?? 0) + step))}>
        <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.stepTxt}>+</Text>
      </Pressable>
    </View>
  );
}

// ---------- IconLine ----------
/** A small icon before a line of text that wraps (notes, pinned plan notes). */
export function IconLine({ icon, text, small, muted }: { icon: IconName; text: string; small?: boolean; muted?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xs }}>
      <View style={{ paddingTop: small ? 2 : 3 }}>
        <Icon name={icon} size={small ? 12 : 14} color={colors.textMuted} />
      </View>
      <T variant={small ? 'small' : 'body'} muted={muted} style={{ flex: 1 }}>
        {text}
      </T>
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

/** `logo={false}` when the screen already shows the logo above (one logo per screen). */
export function Empty({ text, children, logo = true }: { text: string; children?: ReactNode; logo?: boolean }) {
  return (
    <View style={{ alignItems: 'center', gap: spacing.lg, paddingVertical: logo ? spacing.xxl : spacing.lg }}>
      {logo ? (
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <PlatoLogo size={72} />
        </View>
      ) : null}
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
  segmented: {
    flexDirection: 'row',
    padding: spacing.xs,
    gap: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  segment: { flex: 1, minHeight: 44, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.sm },
  segmentActive: { backgroundColor: colors.primary },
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
  stepTxt: { color: colors.primaryText, fontSize: 20, fontWeight: '700', lineHeight: 22 },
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
