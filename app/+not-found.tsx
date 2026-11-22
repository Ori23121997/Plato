import { router } from 'expo-router';

import { Button, Empty, Screen } from '@/src/components/ui';
import { tr } from '@/src/strings';

export default function NotFoundScreen() {
  return (
    <Screen>
      <Empty text={tr.common.notFound}>
        <Button variant="ghost" title={tr.common.backHome} onPress={() => router.replace('/')} />
      </Empty>
    </Screen>
  );
}
