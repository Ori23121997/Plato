import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ReactNode, useState } from 'react';
import { Alert, Switch, View } from 'react-native';

import { Button, Card, Field, Screen, Stepper, styles, T } from '@/src/components/ui';
import { WeightStepper } from '@/src/components/WeightStepper';
import { useUnits } from '@/src/lib/useUnits';
import { useData } from '@/src/stores/data';
import { useProgramDraft } from '@/src/stores/programDraft';
import { exerciseName, tr } from '@/src/strings';
import { colors, spacing } from '@/src/theme';
import type { ProgramExercise, ProgramSet } from '@/src/types/models';

/** Edit window for one exercise in the program draft: sets, reps, weight, rest and notes. */
export default function ExerciseEdit() {
  const { peId } = useLocalSearchParams<{ peId: string }>();
  const pe = useProgramDraft((s) => s.draft?.exercises.find((x) => x.id === peId));
  const exercise = useData((s) => s.exercises.find((e) => e.id === pe?.exercise_id));

  if (!pe) return null; // removed, or the draft was closed

  return (
    <>
      <Stack.Screen
        options={{
          title: exercise ? exerciseName(exercise) : '',
          headerRight: () => <Button small variant="ghost" title={tr.common.done} onPress={() => router.back()} />,
        }}
      />
      <Editor pe={pe} />
    </>
  );
}

function Editor({ pe }: { pe: ProgramExercise }) {
  const { updateExercise, removeExercise } = useProgramDraft.getState();
  const [perSet, setPerSet] = useState(pe.set_details.length > 0);
  const u = (patch: Partial<ProgramExercise>) => updateExercise(pe.id, patch);
  const { wUnit } = useUnits();

  const setDetail = (i: number, patch: Partial<ProgramSet>) => {
    const existing = pe.set_details.find((s) => s.set_index === i);
    const base: ProgramSet = existing ?? { set_index: i, reps_min: null, reps_max: null, weight_kg: null, note: null };
    u({ set_details: [...pe.set_details.filter((s) => s.set_index !== i), { ...base, ...patch }] });
  };

  // Turning per-set on seeds every set with the general values, so nothing starts empty.
  const togglePerSet = (v: boolean) => {
    setPerSet(v);
    u({
      set_details: v
        ? Array.from({ length: pe.sets }, (_, i) => ({
            set_index: i,
            reps_min: pe.reps_min,
            reps_max: pe.reps_max,
            weight_kg: pe.weight_kg,
            note: null,
          }))
        : [],
    });
  };

  const remove = () =>
    Alert.alert(tr.programs.removeExercise, undefined, [
      { text: tr.common.cancel, style: 'cancel' },
      {
        text: tr.programs.removeExercise,
        style: 'destructive',
        onPress: () => {
          router.back();
          setTimeout(() => removeExercise(pe.id), 300); // after the sheet closes
        },
      },
    ]);

  return (
    <Screen edges={[]}>
      <Card>
        <T variant="h2">{tr.programs.setsAndReps}</T>
        <Row label={tr.programs.sets}>
          <Stepper
            value={pe.sets}
            min={1}
            max={20}
            onChange={(v) => u({ sets: v ?? 1, set_details: pe.set_details.filter((s) => s.set_index < (v ?? 1)) })}
          />
        </Row>
        <Row label={tr.programs.perSet}>
          <Switch
            accessibilityLabel={tr.programs.perSet}
            value={perSet}
            onValueChange={togglePerSet}
            trackColor={{ true: colors.primary, false: colors.surfaceRaised }}
          />
        </Row>

        {perSet ? (
          Array.from({ length: pe.sets }, (_, i) => {
            const d = pe.set_details.find((s) => s.set_index === i);
            const min = d?.reps_min ?? pe.reps_min;
            const max = d?.reps_max ?? pe.reps_max;
            return (
              <View key={i} style={{ gap: spacing.xs, paddingVertical: spacing.sm, borderTopWidth: 1, borderColor: colors.border }}>
                <T variant="bodyBold">
                  {tr.programs.set} {i + 1}
                </T>
                <Row label={tr.programs.repsRange} stacked>
                  <View style={styles.row}>
                    <Stepper value={min} min={1} max={100} onChange={(v) => setDetail(i, { reps_min: v ?? 1, reps_max: Math.max(v ?? 1, max) })} />
                    <T>–</T>
                    <Stepper value={max} min={1} max={100} onChange={(v) => setDetail(i, { reps_min: min, reps_max: Math.max(v ?? 1, min) })} />
                  </View>
                </Row>
                <Row label={`${tr.programs.weight} (${wUnit})`}>
                  <WeightStepper value={d?.weight_kg ?? pe.weight_kg} allowEmpty onChange={(v) => setDetail(i, { weight_kg: v })} />
                </Row>
                <Field placeholder={tr.programs.setNote} value={d?.note ?? ''} onChangeText={(t) => setDetail(i, { note: t || null })} />
              </View>
            );
          })
        ) : (
          <>
            <Row label={tr.programs.repsRange} stacked>
              <View style={styles.row}>
                <Stepper value={pe.reps_min} min={1} max={100} onChange={(v) => u({ reps_min: v ?? 1, reps_max: Math.max(v ?? 1, pe.reps_max) })} />
                <T>–</T>
                <Stepper value={pe.reps_max} min={1} max={100} onChange={(v) => u({ reps_max: Math.max(v ?? 1, pe.reps_min) })} />
              </View>
            </Row>
            <Row label={`${tr.programs.weight} (${wUnit})`}>
              <WeightStepper value={pe.weight_kg} allowEmpty onChange={(v) => u({ weight_kg: v })} />
            </Row>
          </>
        )}
      </Card>

      <Card>
        <Row label={tr.programs.timer}>
          <Switch
            accessibilityLabel={tr.programs.timer}
            value={pe.timer_enabled}
            onValueChange={(v) => u({ timer_enabled: v })}
            trackColor={{ true: colors.primary, false: colors.surfaceRaised }}
          />
        </Row>
        {pe.timer_enabled ? (
          <Row label={`${tr.programs.rest} (${tr.common.sec})`}>
            <Stepper value={pe.rest_seconds} step={15} max={1800} onChange={(v) => u({ rest_seconds: v ?? 0 })} />
          </Row>
        ) : null}
      </Card>

      <Field label={tr.programs.exerciseNotes} value={pe.notes ?? ''} onChangeText={(t) => u({ notes: t || null })} multiline />

      <Button title={tr.common.done} onPress={() => router.back()} />
      <Button variant="danger" title={tr.programs.removeExercise} onPress={remove} />
    </Screen>
  );
}

/** `stacked`: label above the controls, for rows too wide for one line (e.g. two steppers). */
function Row({ label, children, stacked }: { label: string; children: ReactNode; stacked?: boolean }) {
  if (stacked)
    return (
      <View style={{ gap: spacing.xs }}>
        <T>{label}</T>
        {children}
      </View>
    );
  return (
    <View style={[styles.row, { justifyContent: 'space-between', minHeight: 40 }]}>
      <T style={{ flexShrink: 1 }}>{label}</T>
      {children}
    </View>
  );
}
