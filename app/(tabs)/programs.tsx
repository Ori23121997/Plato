import { router } from 'expo-router';
import { Alert, View } from 'react-native';

import { Button, Card, Empty, IconButton, Screen, styles, T } from '@/src/components/ui';
import { clone, newId } from '@/src/lib/id';
import { useData } from '@/src/stores/data';
import { he } from '@/src/strings/he';
import { colors, spacing } from '@/src/theme';
import type { Program } from '@/src/types/models';

export default function Programs() {
  const programs = useData((s) => s.programs);
  const exercises = useData((s) => s.exercises);
  const { deleteProgram, saveProgram } = useData.getState();
  const nameOf = (id: string) => exercises.find((e) => e.id === id)?.name_he ?? '';

  const duplicate = (p: Program) =>
    saveProgram({
      ...clone(p),
      id: newId(),
      nickname: `${p.nickname} ${he.common.copySuffix}`,
      exercises: p.exercises.map((e) => ({ ...clone(e), id: newId() })),
    });

  const onLongPress = (p: Program) =>
    Alert.alert(p.nickname, undefined, [
      { text: he.programs.duplicate, onPress: () => duplicate(p) },
      {
        text: he.common.delete,
        style: 'destructive',
        onPress: () =>
          Alert.alert(he.common.confirmDelete, p.nickname, [
            { text: he.common.cancel, style: 'cancel' },
            { text: he.common.delete, style: 'destructive', onPress: () => deleteProgram(p.id) },
          ]),
      },
      { text: he.common.cancel, style: 'cancel' },
    ]);

  return (
    <Screen>
      <View style={[styles.row, { justifyContent: 'space-between' }]}>
        <T variant="title" style={{ flexShrink: 1 }}>
          {he.programs.title}
        </T>
        <Button small title={`+ ${he.programs.new}`} onPress={() => router.push('/program/new')} />
      </View>
      {programs.length === 0 ? (
        <Empty text={he.programs.empty}>
          <Button variant="secondary" title={he.plans.browse} onPress={() => router.navigate('/plans')} />
        </Empty>
      ) : (
        programs.map((p) => (
          <Card key={p.id} onPress={() => router.push(`/program/${p.id}`)}>
            <View style={[styles.row, { justifyContent: 'space-between' }]}>
              <T variant="h2" style={{ flex: 1 }}>
                {p.nickname}
              </T>
              <IconButton icon="more" label={`${he.a11y.moreActions}: ${p.nickname}`} color={colors.primaryText} onPress={() => onLongPress(p)} />
            </View>
            <T muted>
              {he.count.exercises(p.exercises.length)} · {he.count.sets(p.exercises.reduce((n, e) => n + e.sets, 0))}
            </T>
            <T variant="small" muted>
              {p.exercises.slice(0, 4).map((e) => nameOf(e.exercise_id)).join(' · ')}
              {p.exercises.length > 4 ? ' …' : ''}
            </T>
          </Card>
        ))
      )}
      <View style={{ height: spacing.xl }} />
    </Screen>
  );
}
