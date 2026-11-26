import { Pressable, Text, View } from 'react-native';

import { Icon } from '../../components/Icon';
import { openPolicy } from '../../lib/openPolicy';
import { he } from '../../strings/he';
import { colors, font, MAX_FONT_SCALE, radius, spacing } from '../../theme';

/**
 * Required, unticked "I have read and agree to the terms of use and the privacy policy" box, shown wherever an account is created
 * (email sign-up, and complete-profile, which every Google/Apple sign-up passes through). The Israeli privacy
 * authority (2026 consent opinion) treats "by continuing you agree" as weak consent, so it is an active tick.
 */
export function PrivacyConsent({
  checked,
  onChange,
  showError,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  /** set after a submit without the box ticked */
  showError?: boolean;
}) {
  return (
    <View style={{ gap: spacing.xs }}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel={he.auth.consent + he.auth.consentTerms + he.auth.consentAnd + he.auth.consentLink}
        onPress={() => onChange(!checked)}
        hitSlop={8}
        style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <View
          style={{
            width: 24,
            height: 24,
            borderRadius: radius.sm / 2,
            borderWidth: 2,
            borderColor: checked ? colors.primary : showError ? colors.danger : colors.textMuted,
            backgroundColor: checked ? colors.primary : 'transparent',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          {checked ? <Icon name="check" size={16} color={colors.text} /> : null}
        </View>
        <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={[font.body, { flex: 1, color: colors.text, textAlign: 'left' }]}>
          {he.auth.consent}
          <Text
            accessibilityRole="link"
            onPress={() => void openPolicy('terms')}
            style={{ color: colors.primaryText, textDecorationLine: 'underline' }}>
            {he.auth.consentTerms}
          </Text>
          {he.auth.consentAnd}
          <Text
            accessibilityRole="link"
            onPress={() => void openPolicy('privacy')}
            style={{ color: colors.primaryText, textDecorationLine: 'underline' }}>
            {he.auth.consentLink}
          </Text>
        </Text>
      </Pressable>
      {showError && !checked ? (
        <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={[font.small, { color: colors.danger, textAlign: 'left' }]}>
          {he.auth.consentRequired}
        </Text>
      ) : null}
    </View>
  );
}
