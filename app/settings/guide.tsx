import { router } from 'expo-router';
import { View } from 'react-native';

import { Button, Card, Screen, T } from '@/src/components/ui';
import { he } from '@/src/strings/he';
import { colors, radius, spacing } from '@/src/theme';

/** Step-by-step: how to build a plan in the app. */
export default function Guide() {
  const g = he.guide;
  return (
    <Screen edges={[]}>
      <T muted>{g.intro}</T>
      {g.steps.map((s, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' }}>
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: radius.lg,
              backgroundColor: colors.primary,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <T variant="bodyBold" style={{ color: colors.onPrimary }}>
              {i + 1}
            </T>
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <T variant="bodyBold">{s.title}</T>
            <T muted>{s.body}</T>
          </View>
        </View>
      ))}
      <Card>
        <T variant="bodyBold" style={{ color: colors.record }}>
          {g.tipTitle}
        </T>
        <T>{g.tip}</T>
      </Card>
      <Button title={he.programs.new} onPress={() => router.navigate('/programs')} />
    </Screen>
  );
}
