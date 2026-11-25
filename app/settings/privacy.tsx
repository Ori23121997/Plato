import { View } from 'react-native';

import { Screen, T } from '@/src/components/ui';
import { he } from '@/src/strings/he';
import { spacing } from '@/src/theme';

export default function Privacy() {
  const p = he.privacy;
  return (
    <Screen edges={[]}>
      <T variant="small" muted>
        {p.updated}
      </T>
      {p.sections.map((s, i) => (
        <View key={i} style={{ gap: spacing.xs }}>
          <T variant="bodyBold">{s.title}</T>
          <T muted>{s.body}</T>
        </View>
      ))}
    </Screen>
  );
}
