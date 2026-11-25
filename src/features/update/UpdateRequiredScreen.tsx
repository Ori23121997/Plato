import { Linking, View } from 'react-native';

import { Button, Screen, T } from '../../components/ui';
import { PlatoLogo } from '../../components/PlatoLogo';
import { he } from '../../strings/he';
import { spacing } from '../../theme';

/** Replaces the whole app when the server says this build is too old (see useUpdateRequired). */
export function UpdateRequiredScreen({ storeUrl }: { storeUrl: string | null }) {
  return (
    <Screen style={{ flexGrow: 1, justifyContent: 'center' }} edges={['top', 'bottom']}>
      <View style={{ alignItems: 'center', gap: spacing.md }}>
        <PlatoLogo size={90} />
        <T variant="title" center>
          {he.update.title}
        </T>
        <T muted center>
          {he.update.body}
        </T>
      </View>
      {storeUrl ? <Button title={he.update.button} onPress={() => Linking.openURL(storeUrl)} /> : null}
    </Screen>
  );
}
