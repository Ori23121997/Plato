import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, Switch, View } from 'react-native';

import { Button, Card, Field, Screen, Stepper, styles, T } from '@/src/components/ui';
import { YouTubeGuide } from '@/src/components/YouTubeGuide';
import { useData } from '@/src/stores/data';
import { useProgramDraft } from '@/src/stores/programDraft';
import { he } from '@/src/strings/he';
import { colors, spacing } from '@/src/theme';
import type { ProgramExercise, ProgramSet } from '@/src/types/models';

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
        <Field
          label={`${he.programs.notes} (${he.common.optional})`}
          value={draft.notes ?? ''}
          onChangeText={(t) => patch({ notes: t || null })}
          multiline
        />

        <T variant="h2">{he.programs.exercises}</T>
        {draft.exercises.map((pe, i) => (
          <ExerciseEditor key={pe.id} pe={pe} index={i} count={draft.exercises.length} />
        ))}

        <Button variant="secondary" title={`+ ${he.programs.addExercise}`} onPress={() => router.push('/program/pick-exercise')} />
        <Button title={he.common.save} onPress={save} />
      </Screen>
    </>
  );
}

function ExerciseEditor({ pe, index, count }: { pe: ProgramExercise; index: number; count: number }) {
  const exercise = useData((s) => s.exercises.find((e) => e.id === pe.exercise_id));
  const { updateExercise, removeExercise, moveExercise } = useProgramDraft.getState();
  const [perSet, setPerSet] = useState(pe.set_details.length > 0);
  const u = (patch: Partial<ProgramExercise>) => updateExercise(pe.id, patch);
  const guideUrl = pe.youtube_url || exercise?.default_youtube_url;

  const setDetail = (i: number, patch: Partial<ProgramSet>) => {
    const existing = pe.set_details.find((s) => s.set_index === i);
    const base: ProgramSet = existing ?? { set_index: i, reps_min: null, reps_max: null, weight_kg: null, note: null };
    u({ set_details: [...pe.set_details.filter((s) => s.set_index !== i), { ...base, ...patch }] });
  };

  return (
    <Card>
      <View style={[styles.row, { justifyContent: 'space-between' }]}>
        <T variant="bodyBold" style={{ flex: 1 }}>
          {index + 1}. {exercise?.name_he ?? '—'}
        </T>
        <View style={styles.row}>
          <IconBtn label="▲" disabled={index === 0} onPress={() => moveExercise(pe.id, -1)} />
          <IconBtn label="▼" disabled={index === count - 1} onPress={() => moveExercise(pe.id, 1)} />
          <IconBtn label="✕" danger onPress={() => removeExercise(pe.id)} />
        </View>
      </View>

      <Row label={he.programs.sets}>
        <Stepper
          value={pe.sets}
          min={1}
          max={20}
          onChange={(v) => u({ sets: v ?? 1, set_details: pe.set_details.filter((s) => s.set_index < (v ?? 1)) })}
        />
      </Row>
      <Row label={he.programs.repsRange}>
        <View style={styles.row}>
          <Stepper value={pe.reps_min} min={1} max={100} onChange={(v) => u({ reps_min: v ?? 1, reps_max: Math.max(v ?? 1, pe.reps_max) })} />
          <T>–</T>
          <Stepper value={pe.reps_max} min={1} max={100} onChange={(v) => u({ reps_max: Math.max(v ?? 1, pe.reps_min) })} />
        </View>
      </Row>
      <Row label={`${he.programs.weight} (${he.common.kg})`}>
        <Stepper value={pe.weight_kg} step={2.5} max={1000} allowEmpty onChange={(v) => u({ weight_kg: v })} />
      </Row>
      <Row label={he.programs.timer}>
        <Switch value={pe.timer_enabled} onValueChange={(v) => u({ timer_enabled: v })} trackColor={{ true: colors.black }} />
      </Row>
      {pe.timer_enabled ? (
        <Row label={`${he.programs.rest} (${he.common.sec})`}>
          <Stepper value={pe.rest_seconds} step={15} max={1800} onChange={(v) => u({ rest_seconds: v ?? 0 })} />
        </Row>
      ) : null}

      <Field
        label={he.programs.youtube}
        placeholder={exercise?.default_youtube_url ? 'ברירת מחדל: חיפוש ב-YouTube' : 'https://youtu.be/…'}
        value={pe.youtube_url ?? ''}
        onChangeText={(t) => u({ youtube_url: t.trim() || null })}
        autoCapitalize="none"
        keyboardType="url"
      />
      <View style={{ alignItems: 'flex-start' }}>
        <YouTubeGuide url={guideUrl} title={exercise?.name_he} />
      </View>
      <Field
        label={he.programs.exerciseNotes}
        value={pe.notes ?? ''}
        onChangeText={(t) => u({ notes: t || null })}
        multiline
      />

      <Row label={he.programs.perSet}>
        <Switch
          value={perSet}
          onValueChange={(v) => {
            setPerSet(v);
            if (!v) u({ set_details: [] });
          }}
          trackColor={{ true: colors.black }}
        />
      </Row>
      {perSet
        ? Array.from({ length: pe.sets }, (_, i) => {
            const d = pe.set_details.find((s) => s.set_index === i);
            return (
              <View key={i} style={{ gap: spacing.xs, paddingVertical: spacing.xs, borderTopWidth: 1, borderColor: colors.border }}>
                <View style={[styles.row, { justifyContent: 'space-between' }]}>
                  <T variant="bodyBold">
                    {he.programs.set} {i + 1}
                  </T>
                  <Stepper
                    value={d?.weight_kg ?? null}
                    step={2.5}
                    max={1000}
                    allowEmpty
                    suffix={he.common.kg}
                    onChange={(v) => setDetail(i, { weight_kg: v })}
                  />
                </View>
                <Field
                  placeholder={he.programs.setNote}
                  value={d?.note ?? ''}
                  onChangeText={(t) => setDetail(i, { note: t || null })}
                />
              </View>
            );
          })
        : null}
    </Card>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={[styles.row, { justifyContent: 'space-between', minHeight: 40 }]}>
      <T>{label}</T>
      {children}
    </View>
  );
}

function IconBtn({ label, onPress, disabled, danger }: { label: string; onPress: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <Pressable hitSlop={6} disabled={disabled} onPress={onPress} style={{ padding: 6, opacity: disabled ? 0.25 : 1 }}>
      <T variant="bodyBold" style={danger ? { color: colors.danger } : undefined}>
        {label}
      </T>
    </Pressable>
  );
}
