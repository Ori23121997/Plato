import { router } from 'expo-router';

import { Button, Empty, Screen } from '@/src/components/ui';
import { he } from '@/src/strings/he';

export default function NotFoundScreen() {
  return (
    <Screen>
      <Empty text={he.common.notFound}>
        <Button variant="ghost" title={he.common.backHome} onPress={() => router.replace('/')} />
      </Empty>
    </Screen>
  );
}
