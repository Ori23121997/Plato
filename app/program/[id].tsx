import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Alert, AlertButton, View } from 'react-native';

import { Icon } from '@/src/components/Icon';
import { Button, Card, Field, IconButton, Screen, styles, T } from '@/src/components/ui';
import { useData } from '@/src/stores/data';
import { useProgramDraft } from '@/src/stores/programDraft';
import { exerciseName, tr } from '@/src/strings';
import { colors, spacing } from '@/src/theme';
import type { ProgramExercise } from '@/src/types/models';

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
    if (!draft.nickname.trim()) return Alert.alert(tr.common.error, `${tr.programs.nickname}: ${tr.common.required}`);
    if (draft.exercises.length === 0) return Alert.alert(tr.common.error, tr.programs.noExercises);
    useData.getState().saveProgram({ ...draft, nickname: draft.nickname.trim() });
    router.back();
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: draft.nickname || tr.programs.new,
          headerRight: () => <Button small variant="ghost" title={tr.common.save} onPress={save} />,
        }}
      />
      <Screen edges={[]}>
        <Field
          label={tr.programs.nickname}
          placeholder={tr.programs.nicknamePlaceholder}
          value={draft.nickname}
          onChangeText={(t) => patch({ nickname: t })}
          maxLength={40}
        />

        <View style={{ gap: spacing.xs }}>
          <T variant="h2">{tr.programs.exercises}</T>
          {draft.exercises.length > 0 ? (
            <T variant="small" muted>
              {tr.programs.tapToEdit}
            </T>
          ) : null}
        </View>
        {draft.exercises.map((pe, i) => (
          <ExerciseRow key={pe.id} pe={pe} index={i} count={draft.exercises.length} />
        ))}

        <Button variant="secondary" title={`+ ${tr.programs.addExercise}`} onPress={() => router.push('/program/pick-exercise')} />
        <Button title={tr.common.save} onPress={save} />
      </Screen>
    </>
  );
}

/** Compact overview row: number, name and set count. Tap opens the exercise's own edit window. */
function ExerciseRow({ pe, index, count }: { pe: ProgramExercise; index: number; count: number }) {
  const ex = useData((s) => s.exercises.find((e) => e.id === pe.exercise_id));
  const name = ex ? exerciseName(ex) : '—';
  const { removeExercise, moveExercise } = useProgramDraft.getState();
  const open = () => router.push({ pathname: '/program/exercise', params: { peId: pe.id } });

  const actions = () => {
    const buttons: AlertButton[] = [];
    if (index > 0) buttons.push({ text: tr.programs.moveUp, onPress: () => moveExercise(pe.id, -1) });
    if (index < count - 1) buttons.push({ text: tr.programs.moveDown, onPress: () => moveExercise(pe.id, 1) });
    buttons.push({ text: tr.programs.removeExercise, style: 'destructive', onPress: () => removeExercise(pe.id) });
    buttons.push({ text: tr.common.cancel, style: 'cancel' });
    Alert.alert(name, undefined, buttons);
  };

  return (
    <Card onPress={open} accessibilityLabel={`${name}, ${tr.count.sets(pe.sets)}`} style={{ paddingVertical: spacing.md }}>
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
            {tr.count.sets(pe.sets)}
          </T>
        </View>
        <IconButton icon="more" label={`${tr.programs.exerciseActions}: ${name}`} color={colors.textMuted} onPress={actions} />
        <Icon name="forward" size={14} color={colors.textMuted} />
      </View>
    </Card>
  );
}
