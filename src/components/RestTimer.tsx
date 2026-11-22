import * as Haptics from 'expo-haptics';
import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatDuration } from '../lib/stats';
import { useNow } from '../lib/useNow';
import { useActiveWorkout } from '../stores/activeWorkout';
import { he } from '../strings/he';
import { colors, radius, spacing } from '../theme';
import { RaccoonLogo } from './RaccoonLogo';
import { Button, styles, T } from './ui';

/** Floating rest countdown. Based on an absolute end time, so it stays right after backgrounding. */
export function RestTimer() {
  const rest = useActiveWorkout((s) => s.rest);
  const { bottom } = useSafeAreaInsets();
  const now = useNow(250, rest != null);
  const firedFor = useRef<number | null>(null);

  const remaining = rest ? Math.max(0, Math.ceil((rest.endsAt - now) / 1000)) : 0;

  useEffect(() => {
    if (rest && remaining === 0 && firedFor.current !== rest.endsAt) {
      firedFor.current = rest.endsAt;
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const t = setTimeout(() => useActiveWorkout.getState().skipRest(), 1500);
      return () => clearTimeout(t);
    }
  }, [rest, remaining]);

  if (!rest) return null;
  const progress = rest.total > 0 ? remaining / rest.total : 0;

  return (
    <View
      style={{
        position: 'absolute',
        left: spacing.lg,
        right: spacing.lg,
        bottom: bottom + spacing.lg, // above the home indicator
        backgroundColor: colors.surfaceRaised,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        padding: spacing.lg,
        gap: spacing.sm,
        shadowColor: colors.shadow,
        shadowOpacity: 0.5,
        shadowRadius: 16,
      }}>
      <View style={[styles.row, { justifyContent: 'space-between' }]}>
        <T muted>{he.workout.rest}</T>
        {remaining === 0 ? (
          <RaccoonLogo size={44} />
        ) : (
          <T variant="display" style={{ color: colors.primaryText }}>
            {formatDuration(remaining)}
          </T>
        )}
      </View>
      <View style={{ height: 6, backgroundColor: colors.border, borderRadius: 3, overflow: 'hidden' }}>
        <View style={{ height: 6, width: `${progress * 100}%`, backgroundColor: colors.primary, borderRadius: 3 }} />
      </View>
      <View style={[styles.row, { gap: spacing.md }]}>
        <Button
          small
          variant="secondary"
          title={he.workout.addTime}
          style={{ flex: 1 }}
          onPress={() => void useActiveWorkout.getState().addRestTime(15)}
        />
        <Button
          small
          variant="secondary"
          title={he.workout.skipRest}
          style={{ flex: 1 }}
          onPress={() => useActiveWorkout.getState().skipRest()}
        />
      </View>
    </View>
  );
}
