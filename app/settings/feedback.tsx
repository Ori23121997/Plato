import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, View } from 'react-native';

import { Button, Field, Screen, T } from '@/src/components/ui';
import { APP_VERSION } from '@/src/lib/app';
import { supabase } from '@/src/lib/supabase';
import { he } from '@/src/strings/he';
import { spacing } from '@/src/theme';

type Kind = 'idea' | 'bug' | 'other';
const KINDS: Kind[] = ['idea', 'bug', 'other'];
const MAX_LEN = 2000;

/** Suggestions and small bugs go to the `feedback` table (0006); the email is kept for serious matters. */
export default function Feedback() {
  const f = he.feedback;
  const [kind, setKind] = useState<Kind>('idea');
  const [text, setText] = useState('');
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);

  const send = async () => {
    const message = text.trim();
    if (!message) return setError(f.empty);
    setSending(true);
    try {
      const { error: err } = await supabase.from('feedback').insert({
        // user_id is filled in by the server (default auth.uid())
        kind,
        message,
        app_version: APP_VERSION,
        os: `${Platform.OS} ${Platform.Version}`,
      });
      if (err) {
        // the daily limit trigger raises this code (see 0006_feedback.sql)
        Alert.alert(he.common.error, err.message.includes('feedback_limit') ? f.tooMany : f.offline);
        return;
      }
      Alert.alert(f.title, f.sent);
      router.back();
    } catch {
      Alert.alert(he.common.error, f.offline);
    } finally {
      setSending(false);
    }
  };

  return (
    <Screen edges={['bottom']}>
      <T muted>{f.intro}</T>
      {/* three short labels, fits easily in 343pt */}
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        {KINDS.map((k) => (
          <Button
            key={k}
            small
            style={{ flex: 1 }}
            variant={kind === k ? 'primary' : 'secondary'}
            title={f.kinds[k]}
            onPress={() => setKind(k)}
          />
        ))}
      </View>
      <Field
        value={text}
        onChangeText={(t) => {
          setText(t);
          setError(undefined);
        }}
        placeholder={f.placeholder}
        multiline
        maxLength={MAX_LEN}
        error={error}
        style={{ minHeight: 160, textAlignVertical: 'top' }}
      />
      <T variant="small" muted>
        {f.note}
      </T>
      <Button title={f.send} loading={sending} onPress={() => void send()} />
    </Screen>
  );
}
