import { Link } from 'expo-router';

import { Empty, Screen } from '@/src/components/ui';

export default function NotFoundScreen() {
  return (
    <Screen>
      <Empty text="העמוד לא נמצא">
        <Link href="/">חזרה לבית</Link>
      </Empty>
    </Screen>
  );
}
