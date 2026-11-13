import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';

import { Button, Card, Field, Screen, styles, T } from '@/src/components/ui';
import { confirmDeleteWorkout } from '@/src/features/history';
import { formatDate, formatDuration, workoutVolume } from '@/src/lib/stats';
import { useData } from '@/src/stores/data';
import { he } from '@/src/strings/he';
import { colors, spacing } from '@/src/theme';
import type { WorkoutSet } from '@/src/types/models';

export default function WorkoutDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const w = useData((s) => s.workouts.find((x) => x.id === id));
  const [note, setNote] = useState(w?.note ?? '');
  const [editing, setEditing] = useState(false);

  if (!w) return null;

  // group sets by exercise, keeping order
  const groups: { name: string; sets: WorkoutSet[] }[] = [];
  for (const s of w.sets) {
    const g = groups.find((x) => x.name === s.exercise_name_snapshot);
    if (g) g.sets.push(s);
    else groups.push({ name: s.exercise_name_snapshot, sets: [s] });
  }

  const saveNote = () => {
    useData.getState().updateWorkoutNote(w.id, note.trim() || null);
    setEditing(false);
  };

  const editSetNote = (s: WorkoutSet) =>
    Alert.prompt?.(
      he.programs.setNote,
      undefined,
      (text) => useData.getState().updateWorkoutSetNote(w.id, s.id, text.trim() || null),
      'plain-text',
      s.note ?? '',
    );

  return (
    <>
      <Stack.Screen options={{ title: w.program_name_snapshot }} />
      <Screen edges={[]}>
        <T muted>
          {formatDate(w.started_at)} · {formatDuration(w.duration_sec)} · {Math.round(workoutVolume(w))} {he.common.kg}
        </T>

        <Card>
          <T variant="bodyBold">{he.history.note}</T>
          {editing ? (
            <>
              <Field value={note} onChangeText={setNote} multiline placeholder={he.workout.notePlaceholder} autoFocus />
              <Button small title={he.common.save} onPress={saveNote} />
            </>
          ) : (
            <Pressable onPress={() => setEditing(true)}>
              <T muted={!w.note}>{w.note ? `📝 ${w.note}` : `+ ${he.history.addNote}`}</T>
            </Pressable>
          )}
        </Card>

        {groups.map((g) => (
          <Card key={g.name}>
            <T variant="h2">{g.name}</T>
            {g.sets.map((s, i) => (
              <Pressable key={s.id} onPress={() => editSetNote(s)} style={{ gap: 2, paddingVertical: spacing.xs, borderTopWidth: i ? 1 : 0, borderColor: colors.border }}>
                <View style={[styles.row, { justifyContent: 'space-between' }]}>
                  <T>
                    {he.programs.set} {i + 1}
                  </T>
                  <T variant="bodyBold">
                    {s.reps ?? '-'} × {s.weight_kg ?? 0} {he.common.kg}
                  </T>
                </View>
                {s.note ? (
                  <T variant="small" muted>
                    📝 {s.note}
                  </T>
                ) : null}
              </Pressable>
            ))}
          </Card>
        ))}

        <Button variant="danger" title={he.common.delete} onPress={() => confirmDeleteWorkout(w, () => router.back())} />
      </Screen>
    </>
  );
}
