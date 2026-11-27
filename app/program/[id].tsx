import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Alert, View } from 'react-native';

import { Button, Card, Field, IconButton, Screen, styles, T } from '@/src/components/ui';
import { useData } from '@/src/stores/data';
import { useProgramDraft } from '@/src/stores/programDraft';
import { he } from '@/src/strings/he';
import { colors, spacing } from '@/src/theme';
import { fmtCardio } from '@/src/stores/activeWorkout';
import { isCardio, type ProgramExercise } from '@/src/types/models';

export default function ProgramEditor() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const draft = useProgramDraft((s) => s.draft);
  const { load, patch } = useProgramDraft.getState();

  useEffect(() => {
    const existing = useData.getState().programs.find((p) => p.id === id) ?? null;
    load(id === 'new' ? null : existing);
  }, [id, load]);

  if (!draft) return null;

  const save = () => {
    if (!draft.nickname.trim()) return Alert.alert(he.common.error, `${he.programs.nickname}: ${he.common.required}`);
    if (draft.exercises.length === 0) return Alert.alert(he.common.error, he.programs.noExercises);
    useData.getState().saveProgram({ ...draft, nickname: draft.nickname.trim() });
    router.back();
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: draft.nickname || he.programs.new,
          headerRight: () => <Button small variant="ghost" title={he.common.save} onPress={save} />,
        }}
      />
      <Screen edges={[]}>
        <Field
          label={he.programs.nickname}
          placeholder={he.programs.nicknamePlaceholder}
          value={draft.nickname}
          onChangeText={(t) => patch({ nickname: t })}
          maxLength={40}
        />

        <View style={{ gap: spacing.xs }}>
          <T variant="h2">{he.programs.exercises}</T>
          {draft.exercises.length > 0 ? (
            <T variant="small" muted>
              {he.programs.tapToEdit}
            </T>
          ) : null}
        </View>
        {draft.exercises.map((pe, i) => (
          <ExerciseRow key={pe.id} pe={pe} index={i} count={draft.exercises.length} />
        ))}

        <Button variant="secondary" title={`+ ${he.programs.addExercise}`} onPress={() => router.push('/program/pick-exercise')} />
        <Button title={he.common.save} onPress={save} />
      </Screen>
    </>
  );
}

/** Compact overview row: number, name and set count. Tap opens the exercise's own edit window. */
function ExerciseRow({ pe, index, count }: { pe: ProgramExercise; index: number; count: number }) {
  const exercise = useData((s) => s.exercises.find((e) => e.id === pe.exercise_id));
  const name = exercise?.name_he ?? '—';
  // cardio: "1 segment · 30:00 · 5 km"; strength: "3 sets"
  const summary = isCardio(exercise)
    ? [he.count.segments(pe.sets), fmtCardio(pe.duration_sec, pe.distance_m)].filter(Boolean).join(' · ')
    : he.count.sets(pe.sets);
  const { removeExercise, moveExercise } = useProgramDraft.getState();
  const open = () => router.push({ pathname: '/program/exercise', params: { peId: pe.id } });

  // One tap on the trash still asks first, so a mis-tap doesn't lose the exercise's sets and notes.
  const remove = () =>
    Alert.alert(name, undefined, [
      { text: he.common.cancel, style: 'cancel' },
      { text: he.programs.removeExercise, style: 'destructive', onPress: () => removeExercise(pe.id) },
    ]);

  return (
    <Card onPress={open} accessibilityLabel={`${name}, ${summary}`} style={{ paddingVertical: spacing.md }}>
      <View style={styles.row}>
        <View
          style={{
            width: 30,
            height: 30,
            borderRadius: 15,
            backgroundColor: colors.primarySoft,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <T variant="small" style={{ color: colors.primaryText, fontWeight: '700' }}>
            {index + 1}
          </T>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <T variant="bodyBold" numberOfLines={2}>
            {name}
          </T>
          <T variant="small" muted>
            {summary}
          </T>
        </View>
        {/* reorder and remove right on the row; tapping the row itself opens the editor */}
        <View style={{ flexDirection: 'row' }}>
          <IconButton
            icon="up"
            size={17}
            label={`${he.programs.moveUp}: ${name}`}
            color={colors.textMuted}
            disabled={index === 0}
            onPress={() => moveExercise(pe.id, -1)}
          />
          <IconButton
            icon="down"
            size={17}
            label={`${he.programs.moveDown}: ${name}`}
            color={colors.textMuted}
            disabled={index === count - 1}
            onPress={() => moveExercise(pe.id, 1)}
          />
          <IconButton icon="trash" size={17} label={`${he.programs.removeExercise}: ${name}`} color={colors.textMuted} onPress={remove} />
        </View>
      </View>
    </Card>
  );
}
