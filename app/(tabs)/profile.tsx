import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, View } from 'react-native';

import { RaccoonLogo } from '@/src/components/RaccoonLogo';
import { Button, Card, Section, Screen, styles, T } from '@/src/components/ui';
import { deleteAccount, signOut } from '@/src/features/auth/api';
import { pickAndUploadAvatar } from '@/src/features/profile/avatar';
import { computeStats, formatDate } from '@/src/lib/stats';
import { useData } from '@/src/stores/data';
import { he } from '@/src/strings/he';
import { colors, radius, spacing } from '@/src/theme';

export default function Profile() {
  const profile = useData((s) => s.profile);
  const workouts = useData((s) => s.workouts);
  const measurements = useData((s) => s.measurements);
  const [uploading, setUploading] = useState(false);
  const stats = useMemo(() => computeStats(workouts), [workouts]);

  const weights = measurements.filter((m) => m.weight_kg != null);
  const currentWeight = weights[0]?.weight_kg ?? null;
  const currentHeight = measurements.find((m) => m.height_cm != null)?.height_cm ?? profile?.height_cm ?? null;

  if (!profile) return null;

  const changePhoto = async () => {
    setUploading(true);
    try {
      await pickAndUploadAvatar();
    } catch (e) {
      Alert.alert(he.common.error, e instanceof Error ? e.message : String(e));
    } finally {
      setUploading(false);
    }
  };

  const promptMeasure = (kind: 'weight' | 'height') => {
    const title = kind === 'weight' ? `${he.profile.updateWeight} (${he.common.kg})` : `${he.profile.updateHeight} (${he.common.cm})`;
    const current = kind === 'weight' ? currentWeight : currentHeight;
    Alert.prompt(
      title,
      undefined,
      (text) => {
        const n = Number(text.replace(',', '.'));
        const [min, max] = kind === 'weight' ? [20, 400] : [50, 260];
        if (!Number.isFinite(n) || n < min || n > max) return Alert.alert(he.common.error, `${min}–${max}`);
        useData.getState().addMeasurement(kind === 'weight' ? { weight_kg: n } : { height_cm: n });
      },
      'plain-text',
      current != null ? String(current) : '',
      'decimal-pad',
    );
  };

  const confirmDelete = () =>
    Alert.alert(he.profile.deleteAccount, he.profile.deleteAccountConfirm, [
      { text: he.common.cancel, style: 'cancel' },
      {
        text: he.common.delete,
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteAccount();
          } catch (e) {
            Alert.alert(he.common.error, e instanceof Error ? e.message : String(e));
          }
        },
      },
    ]);

  return (
    <Screen>
      {/* header */}
      <View style={{ alignItems: 'center', gap: spacing.sm }}>
        <Pressable onPress={changePhoto} style={{ width: 110, height: 110, borderRadius: 55, overflow: 'hidden', borderWidth: 3, borderColor: colors.black, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white }}>
          {uploading ? (
            <ActivityIndicator color={colors.black} />
          ) : profile.avatar_url ? (
            <Image source={{ uri: profile.avatar_url }} style={{ width: '100%', height: '100%' }} />
          ) : (
            <RaccoonLogo size={90} />
          )}
        </Pressable>
        <T variant="small" muted>
          {he.profile.changePhoto}
        </T>
        <T variant="title" center>
          {profile.full_name}
        </T>
        <T muted center>
          @{profile.username}
          {profile.level ? ` · ${he.level[profile.level]}` : ''}
        </T>
      </View>

      {/* stats */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
        <StatTile label={he.profile.thisWeek} value={stats.thisWeek} big />
        <StatTile label={he.profile.thisMonth} value={stats.thisMonth} />
        <StatTile label={he.profile.streak} value={stats.weekStreak} />
        <StatTile label={he.profile.volumeWeek} value={stats.volumeWeek.toLocaleString('he-IL')} />
      </View>
      <T muted>
        {he.profile.lastWorkout}: {stats.last ? `${stats.last.program_name_snapshot} · ${formatDate(stats.last.started_at)}` : he.profile.never}
      </T>

      {/* measures */}
      <Section title={he.profile.measures}>
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <MeasureCard label={he.auth.weight} value={currentWeight} unit={he.common.kg} onPress={() => promptMeasure('weight')} />
          <MeasureCard label={he.auth.height} value={currentHeight} unit={he.common.cm} onPress={() => promptMeasure('height')} />
        </View>
        {weights.length > 1 ? <WeightTrend values={weights.slice(0, 12).reverse().map((m) => m.weight_kg as number)} /> : null}
      </Section>

      {/* settings */}
      <Section title={he.profile.settings}>
        <Button variant="secondary" title={he.profile.editProfile} onPress={() => router.push('/edit-profile')} />
        <Button variant="secondary" title={he.auth.signOut} onPress={signOut} />
        <Button variant="danger" title={he.profile.deleteAccount} onPress={confirmDelete} />
      </Section>
    </Screen>
  );
}

function StatTile({ label, value, big }: { label: string; value: number | string; big?: boolean }) {
  return (
    <View
      style={{
        flexBasis: '47%',
        flexGrow: 1,
        backgroundColor: big ? colors.black : colors.surface,
        borderRadius: radius.lg,
        padding: spacing.lg,
        gap: spacing.xs,
      }}>
      <T variant="title" style={{ color: big ? colors.white : colors.text }}>
        {value}
      </T>
      <T variant="small" style={{ color: big ? '#CCCCCC' : colors.textMuted }}>
        {label}
      </T>
    </View>
  );
}

function MeasureCard({ label, value, unit, onPress }: { label: string; value: number | null; unit: string; onPress: () => void }) {
  return (
    <Card style={{ flex: 1 }} onPress={onPress}>
      <T variant="small" muted>
        {label} · {he.common.edit} ✎
      </T>
      <T variant="h2">{value != null ? `${value} ${unit}` : '—'}</T>
    </Card>
  );
}

/** Tiny bar chart of the last weigh-ins (oldest → newest). */
function WeightTrend({ values }: { values: number[] }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  return (
    <Card>
      <View style={[styles.row, { justifyContent: 'space-between' }]}>
        <T variant="small" muted>
          {he.profile.weightHistory}
        </T>
        <T variant="small" muted>
          {min}–{max} {he.common.kg}
        </T>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 60, gap: 4 }}>
        {values.map((v, i) => (
          <View
            key={i}
            style={{
              flex: 1,
              height: 10 + ((v - min) / span) * 50,
              backgroundColor: i === values.length - 1 ? colors.black : colors.gray,
              borderRadius: 3,
            }}
          />
        ))}
      </View>
    </Card>
  );
}
