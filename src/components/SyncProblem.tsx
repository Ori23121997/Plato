import { Alert, View } from 'react-native';

import { failedItemCount, useData } from '../stores/data';
import { he } from '../strings/he';
import { colors, spacing } from '../theme';
import { Button, Card, styles, T } from './ui';

/** Shown when the server refused some changes (see `failed` in the data store). Hidden otherwise. */
export function SyncProblem() {
  const count = useData((s) => failedItemCount(s.failed));
  const syncing = useData((s) => s.syncing);
  if (count === 0) return null;

  const discard = () =>
    Alert.alert(he.syncProblem.discard, he.syncProblem.discardConfirm, [
      { text: he.common.cancel, style: 'cancel' },
      { text: he.syncProblem.discard, style: 'destructive', onPress: () => useData.getState().discardFailed() },
    ]);

  return (
    <Card style={{ borderWidth: 1, borderColor: colors.danger, gap: spacing.sm }}>
      <T variant="bodyBold" style={{ color: colors.danger }}>
        ⚠️ {he.syncProblem.title} ({count})
      </T>
      <T variant="small" muted>
        {he.syncProblem.body}
      </T>
      <View style={[styles.row, { flexWrap: 'wrap' }]}>
        <Button small variant="secondary" title={he.syncProblem.retry} loading={syncing} onPress={() => void useData.getState().sync()} />
        <Button small variant="danger" title={he.syncProblem.discard} onPress={discard} />
      </View>
    </Card>
  );
}
