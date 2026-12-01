import { router } from 'expo-router';
import { View } from 'react-native';

import { Icon } from '@/src/components/Icon';
import { SyncProblem } from '@/src/components/SyncProblem';
import { Card, Empty, IconButton, IconLine, Screen, styles, T } from '@/src/components/ui';
import { confirmDeleteWorkout } from '@/src/features/history';
import { formatDate, formatDuration, workoutDistance, workoutVolume } from '@/src/lib/stats';
import { useUnits } from '@/src/lib/useUnits';
import { useData } from '@/src/stores/data';
import { he } from '@/src/strings/he';
import { colors } from '@/src/theme';

export default function History() {
  const workouts = useData((s) => s.workouts);
  const pending = useData((s) => s.outbox.length);
  const u = useUnits();

  return (
    <Screen>
      <T variant="title">{he.history.title}</T>
      {pending > 0 ? (
        <View style={styles.row}>
          <Icon name="sync" size={13} color={colors.textMuted} />
          <T variant="small" muted>
            {he.common.pendingSync} ({pending})
          </T>
        </View>
      ) : null}
      <SyncProblem />

      {workouts.length === 0 ? (
        <Empty text={he.history.empty} />
      ) : (
        workouts.map((w) => {
          const exerciseCount = new Set(w.sets.map((s) => s.exercise_name_snapshot)).size;
          return (
            <Card key={w.id} onPress={() => router.push(`/history/${w.id}`)}>
              <View style={[styles.row, { justifyContent: 'space-between' }]}>
                <View style={{ flex: 1, gap: 2 }}>
                  <T variant="h2">{w.program_name_snapshot}</T>
                  <T variant="small" muted>
                    {formatDate(w.started_at)} · {formatDuration(w.duration_sec)}
                  </T>
                </View>
                <IconButton icon="trash" label={he.a11y.deleteWorkout} color={colors.textMuted} onPress={() => confirmDeleteWorkout(w)} />
              </View>
              <T variant="small" muted>
                {he.count.exercises(exerciseCount)} · {he.count.sets(w.sets.length)} · {Math.round(u.w(workoutVolume(w)))} {u.wUnit}
                {workoutDistance(w) > 0 ? ` · ${u.dText(workoutDistance(w))}` : ''}
              </T>
              {w.note ? <IconLine icon="note" text={w.note} /> : null}
            </Card>
          );
        })
      )}
    </Screen>
  );
}
