import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ReactNode, useState } from 'react';
import { Alert, View } from 'react-native';

import { Button, Card, Field, Screen, Stepper, styles, T, Toggle } from '@/src/components/ui';
import { WeightStepper } from '@/src/components/WeightStepper';
import { YouTubeGuide } from '@/src/components/YouTubeGuide';
import { useUnits } from '@/src/lib/useUnits';
import { useData } from '@/src/stores/data';
import { useProgramDraft } from '@/src/stores/programDraft';
import { he } from '@/src/strings/he';
import { colors, spacing } from '@/src/theme';
import { isCardio, type ProgramExercise, type ProgramSet } from '@/src/types/models';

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
          title: exercise?.name_he ?? '',
          headerRight: () => <Button small variant="ghost" title={he.common.done} onPress={() => router.back()} />,
        }}
      />
      <Editor
        pe={pe}
        cardio={isCardio(exercise)}
        guide={pe.youtube_url || exercise?.default_youtube_url}
        name={exercise?.name_he}
      />
    </>
  );
}

function Editor({
  pe,
  cardio,
  guide,
  name,
}: {
  pe: ProgramExercise;
  cardio: boolean;
  guide?: string | null;
  name?: string;
}) {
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
    Alert.alert(he.programs.removeExercise, undefined, [
      { text: he.common.cancel, style: 'cancel' },
      {
        text: he.programs.removeExercise,
        style: 'destructive',
        onPress: () => {
          router.back();
          setTimeout(() => removeExercise(pe.id), 300); // after the sheet closes
        },
      },
    ]);

  return (
    <Screen edges={[]}>
      {cardio ? null : <YouTubeGuide url={guide} title={name} />}
      {cardio ? (
        <CardioTargets pe={pe} onChange={u} />
      ) : (
        <Card>
          <T variant="h2">{he.programs.setsAndReps}</T>
          <Row label={he.programs.sets}>
            <Stepper
              value={pe.sets}
              min={1}
              max={20}
              onChange={(v) => u({ sets: v ?? 1, set_details: pe.set_details.filter((s) => s.set_index < (v ?? 1)) })}
            />
          </Row>
          <Row label={he.programs.perSet}>
            <Toggle label={he.programs.perSet} value={perSet} onChange={togglePerSet} />
          </Row>

          {perSet ? (
            Array.from({ length: pe.sets }, (_, i) => {
              const d = pe.set_details.find((s) => s.set_index === i);
              const min = d?.reps_min ?? pe.reps_min;
              const max = d?.reps_max ?? pe.reps_max;
              return (
                <View key={i} style={{ gap: spacing.xs, paddingVertical: spacing.sm, borderTopWidth: 1, borderColor: colors.border }}>
                  <T variant="bodyBold">
                    {he.programs.set} {i + 1}
                  </T>
                  <Row label={he.programs.repsRange} stacked>
                    <View style={styles.row}>
                      <Stepper value={min} min={1} max={100} onChange={(v) => setDetail(i, { reps_min: v ?? 1, reps_max: Math.max(v ?? 1, max) })} />
                      <T>–</T>
                      <Stepper value={max} min={1} max={100} onChange={(v) => setDetail(i, { reps_min: min, reps_max: Math.max(v ?? 1, min) })} />
                    </View>
                  </Row>
                  <Row label={`${he.programs.weight} (${wUnit})`}>
                    <WeightStepper value={d?.weight_kg ?? pe.weight_kg} allowEmpty onChange={(v) => setDetail(i, { weight_kg: v })} />
                  </Row>
                  <Field placeholder={he.programs.setNote} value={d?.note ?? ''} onChangeText={(t) => setDetail(i, { note: t || null })} />
                </View>
              );
            })
          ) : (
            <>
              <Row label={he.programs.repsRange} stacked>
                <View style={styles.row}>
                  <Stepper value={pe.reps_min} min={1} max={100} onChange={(v) => u({ reps_min: v ?? 1, reps_max: Math.max(v ?? 1, pe.reps_max) })} />
                  <T>–</T>
                  <Stepper value={pe.reps_max} min={1} max={100} onChange={(v) => u({ reps_max: Math.max(v ?? 1, pe.reps_min) })} />
                </View>
              </Row>
              <Row label={`${he.programs.weight} (${wUnit})`}>
                <WeightStepper value={pe.weight_kg} allowEmpty onChange={(v) => u({ weight_kg: v })} />
              </Row>
            </>
          )}
        </Card>
      )}

      <Card>
        <Row label={cardio ? he.cardio.restBetween : he.programs.timer}>
          <Toggle label={cardio ? he.cardio.restBetween : he.programs.timer} value={pe.timer_enabled} onChange={(v) => u({ timer_enabled: v })} />
        </Row>
        {pe.timer_enabled ? (
          <Row label={`${he.programs.rest} (${he.common.sec})`}>
            <Stepper value={pe.rest_seconds} step={15} max={1800} onChange={(v) => u({ rest_seconds: v ?? 0 })} />
          </Row>
        ) : null}
      </Card>

      <Field label={he.programs.exerciseNotes} value={pe.notes ?? ''} onChangeText={(t) => u({ notes: t || null })} multiline />

      <Button title={he.common.done} onPress={() => router.back()} />
      <Button variant="danger" title={he.programs.removeExercise} onPress={remove} />
    </Screen>
  );
}

/** Cardio: number of segments, and a time and distance target for each (both optional). */
function CardioTargets({ pe, onChange }: { pe: ProgramExercise; onChange: (patch: Partial<ProgramExercise>) => void }) {
  const units = useUnits();
  const minutes = pe.duration_sec == null ? null : Math.round((pe.duration_sec / 60) * 10) / 10;
  const paceText = units.paceText(pe.duration_sec, pe.distance_m);
  return (
    <Card>
      <T variant="h2">{he.cardio.title}</T>
      <Row label={he.cardio.segments}>
        <Stepper value={pe.sets} min={1} max={20} onChange={(v) => onChange({ sets: v ?? 1 })} />
      </Row>
      <T variant="small" muted>
        {he.cardio.segmentsHint}
      </T>
      <Row label={he.cardio.timeMin}>
        <Stepper
          value={minutes}
          min={0}
          max={600}
          allowEmpty
          onChange={(v) => onChange({ duration_sec: v == null || v === 0 ? null : Math.round(v * 60) })}
        />
      </Row>
      <Row label={`${he.cardio.distance} (${units.dUnit})`}>
        <Stepper
          value={pe.distance_m == null ? null : units.d(pe.distance_m)}
          step={units.dStep}
          min={0}
          max={300}
          allowEmpty
          onChange={(v) => onChange({ distance_m: v == null || v === 0 ? null : units.toM(v) })}
        />
      </Row>
      {paceText ? (
        <T variant="small" muted>
          {he.cardio.pace}: {paceText}
        </T>
      ) : null}
    </Card>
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
