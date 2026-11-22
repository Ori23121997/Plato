import { Alert } from 'react-native';

import { formatDate } from '../lib/stats';
import { useData } from '../stores/data';
import { tr } from '../strings';
import type { Workout } from '../types/models';

export function confirmDeleteWorkout(w: Workout, after?: () => void) {
  Alert.alert(tr.history.deleteConfirm, `${w.program_name_snapshot} · ${formatDate(w.started_at)}`, [
    { text: tr.common.cancel, style: 'cancel' },
    {
      text: tr.common.delete,
      style: 'destructive',
      onPress: () => {
        useData.getState().deleteWorkout(w.id);
        after?.();
      },
    },
  ]);
}
