import { Alert } from 'react-native';

import { formatDate } from '../lib/stats';
import { useData } from '../stores/data';
import { he } from '../strings/he';
import type { Workout } from '../types/models';

export function confirmDeleteWorkout(w: Workout, after?: () => void) {
  Alert.alert(he.history.deleteConfirm, `${w.program_name_snapshot} · ${formatDate(w.started_at)}`, [
    { text: he.common.cancel, style: 'cancel' },
    {
      text: he.common.delete,
      style: 'destructive',
      onPress: () => {
        useData.getState().deleteWorkout(w.id);
        after?.();
      },
    },
  ]);
}
