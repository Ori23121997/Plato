import { router } from 'expo-router';
import { Alert, View } from 'react-native';

import { Button, Card, Empty, IconButton, Screen, styles, T } from '@/src/components/ui';
import { clone, newId } from '@/src/lib/id';
import { useData } from '@/src/stores/data';
import { exerciseName, tr } from '@/src/strings';
import { colors, spacing } from '@/src/theme';
import type { Program } from '@/src/types/models';

export default function Programs() {
  const programs = useData((s) => s.programs);
  const exercises = useData((s) => s.exercises);
  const { deleteProgram, saveProgram } = useData.getState();
  const nameOf = (id: string) => {
    const e = exercises.find((x) => x.id === id);
    return e ? exerciseName(e) : '';
  };

  const duplicate = (p: Program) =>
    saveProgram({
      ...clone(p),
      id: newId(),
      nickname: `${p.nickname} ${tr.common.copySuffix}`,
      exercises: p.exercises.map((e) => ({ ...clone(e), id: newId() })),
    });

  const onLongPress = (p: Program) =>
    Alert.alert(p.nickname, undefined, [
      { text: tr.programs.duplicate, onPress: () => duplicate(p) },
      {
        text: tr.common.delete,
        style: 'destructive',
        onPress: () =>
          Alert.alert(tr.common.confirmDelete, p.nickname, [
            { text: tr.common.cancel, style: 'cancel' },
            { text: tr.common.delete, style: 'destructive', onPress: () => deleteProgram(p.id) },
          ]),
      },
      { text: tr.common.cancel, style: 'cancel' },
    ]);

  return (
    <Screen>
      <View style={[styles.row, { justifyContent: 'space-between' }]}>
        <T variant="title" style={{ flexShrink: 1 }}>
          {tr.programs.title}
        </T>
        <Button small title={`+ ${tr.programs.new}`} onPress={() => router.push('/program/new')} />
      </View>

      {programs.length === 0 ? (
        <Empty text={tr.programs.empty} />
      ) : (
        programs.map((p) => (
          <Card key={p.id} onPress={() => router.push(`/program/${p.id}`)}>
            <View style={[styles.row, { justifyContent: 'space-between' }]}>
              <T variant="h2" style={{ flex: 1 }}>
                {p.nickname}
              </T>
              <IconButton icon="more" label={`${tr.a11y.moreActions}: ${p.nickname}`} color={colors.primaryText} onPress={() => onLongPress(p)} />
            </View>
            <T muted>
              {tr.count.exercises(p.exercises.length)} · {tr.count.sets(p.exercises.reduce((n, e) => n + e.sets, 0))}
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
