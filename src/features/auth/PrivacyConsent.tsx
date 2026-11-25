import { router } from 'expo-router';
import { Text } from 'react-native';

import { he } from '../../strings/he';
import { colors, font, MAX_FONT_SCALE } from '../../theme';

/** "By continuing you accept the privacy policy", with a link. Shown wherever an account is created. */
export function PrivacyConsent() {
  return (
    <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={[font.small, { color: colors.textMuted, textAlign: 'center' }]}>
      {he.auth.consent}{' '}
      <Text
        accessibilityRole="link"
        onPress={() => router.push('/privacy')}
        style={{ color: colors.primaryText, textDecorationLine: 'underline' }}>
        {he.auth.consentLink}
      </Text>
    </Text>
  );
}
