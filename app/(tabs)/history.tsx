import { router } from 'expo-router';
import { View } from 'react-native';

import { SyncProblem } from '@/src/components/SyncProblem';
import { Button, Card, Empty, Screen, styles, T } from '@/src/components/ui';
import { confirmDeleteWorkout } from '@/src/features/history';
import { formatDate, formatDuration, workoutVolume } from '@/src/lib/stats';
import { useData } from '@/src/stores/data';
import { he } from '@/src/strings/he';

export default function History() {
  const workouts = useData((s) => s.workouts);
  const pending = useData((s) => s.outbox.length);

  return (
    <Screen>
      <T variant="title">{he.history.title}</T>
      {pending > 0 ? (
        <T variant="small" muted>
          ⟳ {he.common.pendingSync} ({pending})
        </T>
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
                <Button small variant="ghost" title="🗑" onPress={() => confirmDeleteWorkout(w)} />
              </View>
              <T variant="small" muted>
                {exerciseCount} תרגילים · {w.sets.length} סטים · {Math.round(workoutVolume(w))} {he.common.kg}
              </T>
              {w.note ? <T>📝 {w.note}</T> : null}
            </Card>
          );
        })
      )}
    </Screen>
  );
}
