import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';

import { Button, Card, Field, IconButton, IconLine, Screen, styles, T } from '@/src/components/ui';
import { confirmDeleteWorkout } from '@/src/features/history';
import { isCardioSet } from '@/src/lib/records';
import { formatDate, formatDuration, workoutDistance, workoutVolume } from '@/src/lib/stats';
import { formatClock } from '@/src/lib/units';
import { useUnits } from '@/src/lib/useUnits';
import { useData } from '@/src/stores/data';
import { he } from '@/src/strings/he';
import { colors, spacing } from '@/src/theme';
import type { WorkoutSet } from '@/src/types/models';


export default function WorkoutDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const w = useData((s) => s.workouts.find((x) => x.id === id));
  const [note, setNote] = useState(w?.note ?? '');
  const [editing, setEditing] = useState(false);
  const u = useUnits();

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
      <Stack.Screen
        options={{
          title: w.program_name_snapshot,
          headerRight: () => (
            <IconButton icon="share" label={he.share.a11y} onPress={() => router.push({ pathname: '/share/[id]', params: { id: w.id } })} />
          ),
        }}
      />
      <Screen edges={[]}>
        <T muted>
          {formatDate(w.started_at)} · {formatDuration(w.duration_sec)} · {Math.round(u.w(workoutVolume(w)))} {u.wUnit}
          {workoutDistance(w) > 0 ? ` · ${u.dText(workoutDistance(w))}` : ''}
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
              {w.note ? <IconLine icon="note" text={w.note} /> : <T muted>+ {he.history.addNote}</T>}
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
                    {isCardioSet(s) ? he.cardio.segment : he.programs.set} {i + 1}
                  </T>
                  <T variant="bodyBold">
                    {isCardioSet(s)
                      ? [s.duration_sec ? formatClock(s.duration_sec) : null, s.distance_m ? u.dText(s.distance_m) : null]
                          .filter(Boolean)
                          .join(' · ') || '-'
                      : `${s.reps ?? '-'} × ${u.wText(s.weight_kg ?? 0)}`}
                  </T>
                </View>
                {isCardioSet(s) && u.paceText(s.duration_sec, s.distance_m) ? (
                  <T variant="small" muted>
                    {he.cardio.pace}: {u.paceText(s.duration_sec, s.distance_m)}
                  </T>
                ) : null}
                {s.note ? <IconLine icon="note" text={s.note} small muted /> : null}
              </Pressable>
            ))}
          </Card>
        ))}

        <Button variant="danger" title={he.common.delete} onPress={() => confirmDeleteWorkout(w, () => router.back())} />
      </Screen>
    </>
  );
}
