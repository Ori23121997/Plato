import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Chips, Field, T, useHeaderOverlap } from '@/src/components/ui';
import { useData } from '@/src/stores/data';
import { useProgramDraft } from '@/src/stores/programDraft';
import { exerciseName, tr } from '@/src/strings';
import { colors, spacing } from '@/src/theme';
import type { Exercise, Muscle } from '@/src/types/models';

type Filter = Muscle | 'all';
const filters = (Object.keys(tr.muscle) as Filter[]).map((k) => ({ key: k, label: tr.muscle[k] }));

export default function PickExercise() {
  const exercises = useData((s) => s.exercises);
  const [q, setQ] = useState('');
  const [muscle, setMuscle] = useState<Filter>('all');
  const [creating, setCreating] = useState(false);
  const { overlap, ref, onLayout } = useHeaderOverlap();
  const { bottom } = useSafeAreaInsets();

  const list = useMemo(() => {
    const query = q.trim().toLowerCase();
    return exercises.filter(
      (e) =>
        (muscle === 'all' || e.muscle_group === muscle) &&
        (!query || e.name_he.includes(query) || e.name_en.toLowerCase().includes(query)),
    );
  }, [exercises, q, muscle]);

  const pick = (e: Exercise) => {
    useProgramDraft.getState().addExercise(e);
    router.back();
  };

  const createCustom = () => {
    const name = q.trim();
    if (!name) return;
    const m: Muscle = muscle === 'all' ? 'full_body' : muscle;
    pick(useData.getState().addCustomExercise({ name_he: name, muscle_group: m }));
  };

  return (
    <View ref={ref} onLayout={onLayout} style={{ flex: 1, backgroundColor: colors.bg, paddingBottom: bottom }}>
      <FlatList
        data={list}
        keyExtractor={(e) => e.id}
        keyboardShouldPersistTaps="handled"
        // iOS 26 draws the modal under its header; we pad by it ourselves (see useHeaderOverlap)
        contentInsetAdjustmentBehavior="never"
        scrollIndicatorInsets={{ top: overlap }}
        automaticallyAdjustKeyboardInsets
        ListHeaderComponent={
          <View style={{ paddingVertical: spacing.lg, gap: spacing.md }}>
            <Field placeholder={tr.programs.search} value={q} onChangeText={setQ} autoCorrect={false} />
            <Chips options={filters} value={muscle} onChange={(k) => setMuscle(k ?? 'all')} />
          </View>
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
            <T variant="bodyBold">{exerciseName(item)}</T>
            <T variant="small" muted>
              {tr.muscle[item.muscle_group]}
              {item.equipment ? ` · ${item.equipment}` : ''}
              {item.is_custom ? ` · ${tr.programs.customExercise}` : ` · ${item.name_en}`}
            </T>
          </Pressable>
        )}
        ListEmptyComponent={
          <T muted center style={{ paddingVertical: spacing.xl }}>
            {exercises.length === 0 ? tr.common.loading : tr.programs.noMatch}
          </T>
        }
        ListFooterComponent={
          <View style={{ paddingTop: spacing.lg, gap: spacing.sm }}>
            {creating || q.trim() ? (
              <Button
                variant="secondary"
                title={`+ ${tr.programs.customExercise}: "${q.trim() || '…'}"`}
                disabled={!q.trim()}
                onPress={createCustom}
              />
            ) : (
              <Button variant="ghost" title={`+ ${tr.programs.customExercise}`} onPress={() => setCreating(true)} />
            )}
            {creating && !q.trim() ? (
              <T variant="small" muted center>
                {tr.programs.customHint}
              </T>
            ) : null}
          </View>
        }
      />
    </View>
  );
}
