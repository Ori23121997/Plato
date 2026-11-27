import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RestTimer } from '@/src/components/RestTimer';
import { Icon } from '@/src/components/Icon';
import { Button, Card, IconButton, IconLine, Stepper, styles, T } from '@/src/components/ui';
import { WeightStepper } from '@/src/components/WeightStepper';
import { YouTubeGuide } from '@/src/components/YouTubeGuide';
import { formatDuration } from '@/src/lib/stats';
import { useUnits } from '@/src/lib/useUnits';
import { useNow } from '@/src/lib/useNow';
import { LiveExercise, LiveSet, useActiveWorkout } from '@/src/stores/activeWorkout';
import { useSettings } from '@/src/stores/settings';
import { he } from '@/src/strings/he';
import { colors, MAX_FONT_SCALE, spacing } from '@/src/theme';

export default function Session() {
  const keepAwake = useSettings((s) => s.keepAwake);
  const session = useActiveWorkout((s) => s.session);
  const rest = useActiveWorkout((s) => s.rest);
  // Full-screen modal: iOS shows it in a separate view layer where <SafeAreaView> sometimes can't find
  // its provider and pads nothing (top row under the notch). Pad by the known insets instead.
  const insets = useSafeAreaInsets();

  if (!session) return null;

  const discard = () =>
    Alert.alert(he.workout.discard, he.workout.discardConfirm, [
      { text: he.common.cancel, style: 'cancel' },
      {
        text: he.workout.discard,
        style: 'destructive',
        onPress: () => {
          router.back();
          setTimeout(() => useActiveWorkout.getState().clear(), 300);
        },
      },
    ]);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.bg,
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
        paddingLeft: insets.left,
        paddingRight: insets.right,
      }}>
      {keepAwake ? <KeepAwake /> : null}
      <View style={[styles.row, { justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingVertical: spacing.sm }]}>
        <IconButton icon="down" label={he.a11y.close} color={colors.primaryText} size={22} onPress={() => router.back()} />
        <View style={{ alignItems: 'center', flex: 1 }}>
          <T variant="bodyBold" center numberOfLines={1}>
            {session.program_name}
          </T>
          <Elapsed since={session.started_at} />
        </View>
        <Button small title={he.workout.finish} onPress={() => router.push('/finish')} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: rest ? 220 : spacing.xxl * 2 }}
          keyboardShouldPersistTaps="handled">
          {session.exercises.map((ex) => (
            <ExerciseCard key={ex.key} ex={ex} />
          ))}
          <Button variant="danger" title={he.workout.discard} onPress={discard} />
        </ScrollView>
      </KeyboardAvoidingView>

      <RestTimer />
    </View>
  );
}

function Elapsed({ since }: { since: string }) {
  const now = useNow(1000);
  return (
    <T variant="h2" style={{ fontVariant: ['tabular-nums'] }}>
      {formatDuration(Math.max(0, Math.floor((now - new Date(since).getTime()) / 1000)))}
    </T>
  );
}

function ExerciseCard({ ex }: { ex: LiveExercise }) {
  const { updateSet, toggleSet, addSet, removeSet } = useActiveWorkout.getState();
  const [noteFor, setNoteFor] = useState<string | null>(null);
  const doneCount = ex.sets.filter((s) => s.completed).length;

  return (
    <Card>
      <View>
        <T variant="h2">{ex.name}</T>
        <T variant="small" muted>
          {doneCount}/{ex.sets.length} {ex.cardio ? he.cardio.segments : he.programs.sets}
          {ex.timer_enabled ? ` · ${he.workout.rest} ${ex.rest_seconds} ${he.common.sec}` : ''}
        </T>
        {ex.cardio ? null : <YouTubeGuide url={ex.youtube_url} title={ex.name} />}
      </View>
      {ex.last ? (
        <T variant="small" muted>
          {he.workout.lastTime}: {ex.last}
        </T>
      ) : null}
      {ex.notes ? <IconLine icon="note" text={ex.notes} small /> : null}

      {ex.sets.map((s, i) => (
        <View key={s.id} style={{ gap: spacing.xs, opacity: s.completed ? 0.55 : 1 }}>
          <View style={[styles.row, { justifyContent: 'space-between' }]}>
            {s.extra ? (
              // Added during the workout: free to edit or remove (steppers sit on the line below).
              <View style={[styles.row, { flex: 1 }]}>
                <T variant="bodyBold">
                  {ex.cardio ? he.cardio.segment : he.programs.set} {i + 1}
                </T>
                <Pressable hitSlop={6} onPress={() => removeSet(ex.key, s.id)}>
                  <T variant="small" style={{ color: colors.danger }}>
                    {ex.cardio ? he.cardio.removeSegment : he.workout.removeSet}
                  </T>
                </Pressable>
              </View>
            ) : (
              // From the plan: read-only, just tick it off.
              <View style={[styles.row, { flex: 1 }]}>
                <T variant="bodyBold" style={{ width: 54 }}>
                  {ex.cardio ? he.cardio.segment : he.programs.set} {i + 1}
                </T>
                <T style={{ flex: 1 }}>{s.target || (ex.cardio ? he.cardio.noTarget : '—')}</T>
              </View>
            )}
            <Pressable
              hitSlop={8}
              accessibilityRole="checkbox"
              accessibilityLabel={ex.cardio ? he.a11y.completeSegment(i + 1) : he.a11y.completeSet(i + 1)}
              accessibilityState={{ checked: s.completed }}
              onPress={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                toggleSet(ex.key, s.id);
              }}
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                borderWidth: 2,
                borderColor: s.completed ? colors.success : colors.border,
                backgroundColor: s.completed ? colors.success : colors.surfaceRaised,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              {s.completed ? <Icon name="check" size={18} color={colors.onSuccess} /> : null}
            </Pressable>
          </View>
          {ex.cardio ? (
            <CardioInputs set={s} onChange={(patch) => updateSet(ex.key, s.id, patch)} />
          ) : s.extra ? (
            <View style={[styles.row, { flexWrap: 'wrap', gap: spacing.md }]}>
              <Stepper
                value={s.reps}
                max={1000}
                allowEmpty
                suffix={he.programs.reps}
                onChange={(v) => updateSet(ex.key, s.id, { reps: v })}
              />
              <WeightStepper value={s.weight_kg} allowEmpty showUnit onChange={(v) => updateSet(ex.key, s.id, { weight_kg: v })} />
            </View>
          ) : null}
          {s.planNote ? (
            <IconLine icon="pin" text={s.planNote} small muted />
          ) : null}
          {noteFor === s.id || s.note ? (
            <TextInput
              autoFocus={noteFor === s.id && !s.note}
              placeholder={ex.cardio ? he.cardio.segmentNote : he.programs.setNote}
              placeholderTextColor={colors.placeholder}
              maxFontSizeMultiplier={MAX_FONT_SCALE}
              accessibilityLabel={ex.cardio ? he.cardio.segmentNote : he.programs.setNote}
              keyboardAppearance="dark"
              selectionColor={colors.primaryText}
              value={s.note ?? ''}
              onChangeText={(t) => updateSet(ex.key, s.id, { note: t || null })}
              onBlur={() => setNoteFor(null)}
              style={{ borderBottomWidth: 1, borderColor: colors.border, paddingVertical: 4, textAlign: 'right', writingDirection: 'rtl', color: colors.text }}
            />
          ) : (
            <Pressable onPress={() => setNoteFor(s.id)}>
              <T variant="small" muted>
                + {ex.cardio ? he.cardio.segmentNote : he.programs.setNote}
              </T>
            </Pressable>
          )}
        </View>
      ))}
      <Button small variant="secondary" title={`+ ${ex.cardio ? he.cardio.addSegment : he.workout.addSet}`} onPress={() => addSet(ex.key)} />
    </Card>
  );
}

/**
 * Cardio segment: time (minutes) and distance, always editable (runners log what they actually did,
 * prefilled from the plan or last time), plus the pace once both are filled in.
 */
function CardioInputs({ set, onChange }: { set: LiveSet; onChange: (patch: Partial<LiveSet>) => void }) {
  const u = useUnits();
  const minutes = set.duration_sec == null ? null : Math.round((set.duration_sec / 60) * 10) / 10;
  const paceText = u.paceText(set.duration_sec, set.distance_m);
  return (
    <View style={{ gap: spacing.xs }}>
      {/* two steppers side by side; wraps to two lines on narrow phones */}
      <View style={[styles.row, { flexWrap: 'wrap', gap: spacing.md }]}>
        <Stepper
          value={minutes}
          min={0}
          max={600}
          allowEmpty
          suffix={he.common.min}
          onChange={(v) => onChange({ duration_sec: v == null ? null : Math.round(v * 60) })}
        />
        <Stepper
          value={set.distance_m == null ? null : u.d(set.distance_m)}
          step={u.dStep}
          min={0}
          max={300}
          allowEmpty
          suffix={u.dUnit}
          onChange={(v) => onChange({ distance_m: v == null ? null : u.toM(v) })}
        />
      </View>
      {paceText ? (
        <T variant="small" muted>
          {he.cardio.pace}: {paceText}
        </T>
      ) : null}
    </View>
  );
}

/** Mounted only while the "keep screen on" setting is enabled (hooks can't be called conditionally). */
function KeepAwake() {
  useKeepAwake();
  return null;
}
