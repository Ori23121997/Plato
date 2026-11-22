import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { Button, Screen, T } from '@/src/components/ui';
import { measurementsCsv, workoutsCsv } from '@/src/lib/exportCsv';
import { useData } from '@/src/stores/data';
import { useSettings } from '@/src/stores/settings';
import { tr } from '@/src/strings';
import { spacing } from '@/src/theme';

/** Writes the CSV to the cache folder and opens the share sheet (save to Files, mail, Drive…). */
async function share(name: string, csv: string) {
  const file = new File(Paths.cache, name);
  file.create({ overwrite: true });
  file.writeSync(csv);
  await Sharing.shareAsync(file.uri, { mimeType: 'text/csv', UTI: 'public.comma-separated-values-text', dialogTitle: name });
}

export default function ExportData() {
  const workouts = useData((s) => s.workouts);
  const measurements = useData((s) => s.measurements);
  const units = useSettings((s) => s.units);
  const [busy, setBusy] = useState<'workouts' | 'measurements' | null>(null);
  const e = tr.exportData;
  const weightUnit = units === 'imperial' ? tr.common.lb : tr.common.kg;
  const heightUnit = units === 'imperial' ? tr.common.ftIn : tr.common.cm;
  const today = new Date().toISOString().slice(0, 10);

  const run = async (kind: 'workouts' | 'measurements') => {
    setBusy(kind);
    try {
      if (kind === 'workouts') await share(`plato-workouts-${today}.csv`, workoutsCsv(workouts, units, e.columns, weightUnit));
      else await share(`plato-measurements-${today}.csv`, measurementsCsv(measurements, units, e.columns, weightUnit, heightUnit));
    } catch (err) {
      Alert.alert(tr.common.error, err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Screen edges={[]}>
      <T muted>{e.intro}</T>
      <View style={{ gap: spacing.xs }}>
        <Button
          title={e.workouts}
          icon="share"
          onPress={() => void run('workouts')}
          loading={busy === 'workouts'}
          disabled={!workouts.length}
        />
        <T variant="small" muted center>
          {workouts.length ? e.workoutsHint(workouts.length) : e.nothing}
        </T>
      </View>
      <View style={{ gap: spacing.xs }}>
        <Button
          variant="secondary"
          title={e.measurements}
          icon="share"
          onPress={() => void run('measurements')}
          loading={busy === 'measurements'}
          disabled={!measurements.length}
        />
        <T variant="small" muted center>
          {measurements.length ? e.measurementsHint(measurements.length) : e.nothing}
        </T>
      </View>
    </Screen>
  );
}
