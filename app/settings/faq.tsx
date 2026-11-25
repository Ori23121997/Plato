import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { SettingsGroup } from '@/src/components/SettingsList';
import { Icon } from '@/src/components/Icon';
import { Screen, T } from '@/src/components/ui';
import { he } from '@/src/strings/he';
import { colors, spacing } from '@/src/theme';

/** Questions collapse to one line each; tapping one opens its answer. */
export default function Faq() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <Screen edges={[]}>
      <SettingsGroup>
        {he.faq.map((item, i) => {
          const expanded = open === i;
          return (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              onPress={() => setOpen(expanded ? null : i)}
              style={({ pressed }) => ({
                padding: spacing.lg,
                gap: spacing.sm,
                backgroundColor: pressed ? colors.surfaceRaised : 'transparent',
              })}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                <T variant="bodyBold" style={{ flex: 1 }}>
                  {item.q}
                </T>
                <Icon name={expanded ? 'up' : 'down'} size={14} color={colors.textMuted} />
              </View>
              {expanded ? <T muted>{item.a}</T> : null}
            </Pressable>
          );
        })}
      </SettingsGroup>
    </Screen>
  );
}
