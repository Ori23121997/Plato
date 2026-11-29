import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { Button, Card, Field, Screen, styles, T } from '@/src/components/ui';
import { formatDuration, workoutDistance, workoutVolume } from '@/src/lib/stats';
import { useUnits } from '@/src/lib/useUnits';
import { useActiveWorkout } from '@/src/stores/activeWorkout';
import { useData } from '@/src/stores/data';
import { he } from '@/src/strings/he';

export default function Finish() {
  const [note, setNote] = useState('');
  const u = useUnits();
  const preview = useMemo(() => useActiveWorkout.getState().buildWorkout(null), []);

  if (!preview) return null;
  const setsDone = preview.sets.filter((s) => s.completed).length;

  const save = (thenShare = false) => {
    const w = useActiveWorkout.getState().buildWorkout(note);
    if (!w) return;
    // keep only performed sets in history
    useData.getState().addWorkout({ ...w, sets: w.sets.filter((s) => s.completed) });
    router.dismissAll();
    router.navigate('/history');
    if (thenShare) router.push({ pathname: '/share/[id]', params: { id: w.id } });
    setTimeout(() => useActiveWorkout.getState().clear(), 300); // after the modals are gone
  };

  return (
    <Screen edges={[]}>
      <T variant="title">{preview.program_name_snapshot}</T>
      <Card>
        <Stat label={he.workout.duration} value={formatDuration(preview.duration_sec)} />
        <Stat label={he.workout.setsDone} value={`${setsDone}/${preview.sets.length}`} />
        <Stat label={he.workout.volume} value={`${Math.round(u.w(workoutVolume(preview)))} ${u.wUnit}`} />
        {workoutDistance(preview) > 0 ? <Stat label={he.cardio.totalDistance} value={u.dText(workoutDistance(preview))} /> : null}
      </Card>

      <Field
        label={he.workout.noteLabel}
        placeholder={he.workout.notePlaceholder}
        value={note}
        onChangeText={setNote}
        multiline
      />
      <View style={[styles.row, { flexWrap: 'wrap' }]}>
        {he.workout.quickNotes.map((q) => (
          <Button key={q} small variant="secondary" title={q} onPress={() => setNote((n) => (n ? `${n}, ${q}` : q))} />
        ))}
      </View>

      <Button title={he.workout.saveToHistory} onPress={() => save()} disabled={setsDone === 0} />
      <Button variant="secondary" icon="share" title={he.share.saveAndShare} onPress={() => save(true)} disabled={setsDone === 0} />
      {setsDone === 0 ? (
        <T variant="small" muted center>
          {he.workout.markOneSet}
        </T>
      ) : null}
      <Button variant="ghost" title={he.common.cancel} onPress={() => router.back()} />
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={[styles.row, { justifyContent: 'space-between' }]}>
      <T muted>{label}</T>
      <T variant="bodyBold">{value}</T>
    </View>
  );
}
