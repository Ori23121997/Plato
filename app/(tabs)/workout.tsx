import { router } from 'expo-router';
import { Alert, View } from 'react-native';

import { Icon } from '@/src/components/Icon';
import { PlatoLogo } from '@/src/components/PlatoLogo';
import { SyncProblem } from '@/src/components/SyncProblem';
import { Button, Card, Empty, Screen, styles, T } from '@/src/components/ui';
import { formatDate } from '@/src/lib/stats';
import { useActiveWorkout } from '@/src/stores/activeWorkout';
import { useData } from '@/src/stores/data';
import { he } from '@/src/strings/he';
import { colors, spacing } from '@/src/theme';
import type { Program } from '@/src/types/models';

export default function WorkoutTab() {
  const programs = useData((s) => s.programs);
  const workouts = useData((s) => s.workouts);
  const session = useActiveWorkout((s) => s.session);

  const lastDone = (p: Program) => workouts.find((w) => w.program_id === p.id)?.started_at;

  const start = (p: Program) => {
    const begin = () => {
      const { exercises, workouts: history } = useData.getState();
      useActiveWorkout.getState().start(p, exercises, history);
      router.push('/session');
    };
    if (session)
      Alert.alert(he.workout.resume, `${session.program_name} – ${he.workout.discardConfirm}`, [
        { text: he.common.cancel, style: 'cancel' },
        { text: he.workout.start, style: 'destructive', onPress: begin },
      ]);
    else begin();
  };

  return (
    <Screen>
      <View style={{ alignItems: 'center', gap: spacing.sm }}>
        <PlatoLogo size={72} />
        <T variant="title">{he.workout.choose}</T>
      </View>
      <SyncProblem />

      {session ? (
        <Card style={{ backgroundColor: colors.primary, borderColor: colors.primary }} onPress={() => router.push('/session')}>
          <View style={styles.row}>
            <Icon name="play" size={18} color={colors.onPrimary} />
            <T variant="h2" style={{ color: colors.onPrimary, flexShrink: 1 }}>
              {he.workout.resume}
            </T>
          </View>
          <T style={{ color: colors.onPrimary, opacity: 0.75 }}>{session.program_name}</T>
        </Card>
      ) : null}

      {programs.length === 0 ? (
        <Empty text={he.workout.empty} logo={false}>
          <Button title={he.programs.new} onPress={() => router.push('/program/new')} />
          <Button variant="secondary" title={he.plans.browse} onPress={() => router.navigate('/plans')} />
        </Empty>
      ) : (
        programs.map((p) => {
          const last = lastDone(p);
          return (
            <Card key={p.id}>
              <View style={[styles.row, { justifyContent: 'space-between' }]}>
                <View style={{ flex: 1, gap: 2 }}>
                  <T variant="h2">{p.nickname}</T>
                  <T variant="small" muted>
                    {he.count.exercises(p.exercises.length)} · {last ? `${he.profile.lastWorkout}: ${formatDate(last)}` : he.profile.never}
                  </T>
                </View>
                <Button small title={he.workout.start} onPress={() => start(p)} />
              </View>
            </Card>
          );
        })
      )}
    </Screen>
  );
}
