import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Card, Chips, Field, T, useHeaderOverlap } from '@/src/components/ui';
import { normalize, searchExercises } from '@/src/lib/exerciseSearch';
import { useData } from '@/src/stores/data';
import { useProgramDraft } from '@/src/stores/programDraft';
import { he } from '@/src/strings/he';
import { colors, spacing } from '@/src/theme';
import type { Exercise, Muscle } from '@/src/types/models';

type Filter = Muscle | 'all';
const filters = (Object.keys(he.muscle) as Filter[]).map((k) => ({ key: k, label: he.muscle[k] }));
const muscleOptions = filters.filter((f): f is { key: Muscle; label: string } => f.key !== 'all');

export default function PickExercise() {
  const exercises = useData((s) => s.exercises);
  const [q, setQ] = useState('');
  const [muscle, setMuscle] = useState<Filter>('all');
  const { overlap, ref, onLayout } = useHeaderOverlap();
  const { bottom } = useSafeAreaInsets();

  // "add my own exercise" form
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newMuscle, setNewMuscle] = useState<Muscle | null>(null);
  const [formError, setFormError] = useState<string>();

  const list = useMemo(
    () =>
      searchExercises(
        exercises.filter((e) => muscle === 'all' || e.muscle_group === muscle),
        q,
        (e) => he.muscle[e.muscle_group],
      ),
    [exercises, q, muscle],
  );

  const pick = (e: Exercise) => {
    useProgramDraft.getState().addExercise(e);
    router.back();
  };

  const openForm = () => {
    setCreating(true);
    setNewName(q.trim());
    setNewMuscle(muscle === 'all' ? null : muscle);
    setFormError(undefined);
  };

  const createCustom = () => {
    const name = newName.trim().replace(/\s+/g, ' ');
    if (!name) return setFormError(he.programs.customNameRequired);
    if (!newMuscle) return setFormError(he.programs.customMuscleRequired);
    const same = exercises.find((e) => normalize(e.name_he) === normalize(name));
    if (same) return setFormError(he.programs.customExists);
    pick(useData.getState().addCustomExercise({ name_he: name, muscle_group: newMuscle }));
  };

  const form = (
    <Card style={{ gap: spacing.md }}>
      <Field
        label={he.programs.customName}
        value={newName}
        onChangeText={(t) => {
          setNewName(t);
          setFormError(undefined);
        }}
        autoFocus
        autoCorrect={false}
        maxLength={60}
      />
      <T variant="bodyBold">{he.programs.customMuscle}</T>
      <Chips
        options={muscleOptions}
        value={newMuscle}
        onChange={(k) => {
          setNewMuscle(k);
          setFormError(undefined);
        }}
      />
      {formError ? (
        <T variant="small" style={{ color: colors.danger }}>
          {formError}
        </T>
      ) : null}
      <Button title={he.programs.customAdd} onPress={createCustom} />
      <Button variant="ghost" title={he.common.cancel} onPress={() => setCreating(false)} />
    </Card>
  );

  return (
    <View ref={ref} onLayout={onLayout} style={{ flex: 1, backgroundColor: colors.bg, paddingBottom: bottom }}>
      <FlatList
        data={creating ? [] : list}
        keyExtractor={(e) => e.id}
        keyboardShouldPersistTaps="handled"
        // iOS 26 draws the modal under its header; we pad by it ourselves (see useHeaderOverlap)
        contentInsetAdjustmentBehavior="never"
        scrollIndicatorInsets={{ top: overlap }}
        automaticallyAdjustKeyboardInsets
        ListHeaderComponent={
          creating ? (
            <View style={{ paddingVertical: spacing.lg }}>{form}</View>
          ) : (
            <View style={{ paddingVertical: spacing.lg, gap: spacing.md }}>
              <Field placeholder={he.programs.search} value={q} onChangeText={setQ} autoCorrect={false} />
              <Chips options={filters} value={muscle} onChange={(k) => setMuscle(k ?? 'all')} />
              {/* at the top, so it's reachable without scrolling the whole list */}
              <Button variant="secondary" small title={`+ ${he.programs.customExercise}`} onPress={openForm} />
            </View>
          )
        }
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl, paddingTop: overlap }}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => pick(item)}
            style={({ pressed }) => ({
              paddingVertical: spacing.md,
              borderBottomWidth: 1,
              borderColor: colors.border,
              opacity: pressed ? 0.6 : 1,
            })}>
            <T variant="bodyBold">{item.name_he}</T>
            <T variant="small" muted>
              {he.muscle[item.muscle_group]}
              {item.equipment ? ` · ${item.equipment}` : ''}
              {item.is_custom ? ` · ${he.programs.customExercise}` : ` · ${item.name_en}`}
            </T>
          </Pressable>
        )}
        ListEmptyComponent={
          creating ? undefined : (
            <T muted center style={{ paddingVertical: spacing.xl }}>
              {exercises.length === 0 ? he.common.loading : he.programs.noMatch}
            </T>
          )
        }
        ListFooterComponent={
          !creating && q.trim() ? (
            <View style={{ paddingTop: spacing.lg, gap: spacing.sm }}>
              <T variant="small" muted center>
                {he.programs.notFoundTitle}
              </T>
              <Button variant="secondary" title={`+ ${he.programs.customExercise}: "${q.trim()}"`} onPress={openForm} />
            </View>
          ) : undefined
        }
      />
    </View>
  );
}
