import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { ReactNode, useMemo, useState } from 'react';
import { ActionSheetIOS, ActivityIndicator, Alert, Image, Pressable, View } from 'react-native';

import { Icon } from '@/src/components/Icon';
import { RaccoonLogo } from '@/src/components/RaccoonLogo';
import { Card, Chips, Section, Screen, T } from '@/src/components/ui';
import { WeightChart } from '@/src/components/WeightChart';
import { pickAndUploadAvatar, removeAvatar } from '@/src/features/profile/avatar';
import { countWorkouts, formatDate, lastWorkout, StatRange } from '@/src/lib/stats';
import { useData } from '@/src/stores/data';
import { useSettings } from '@/src/stores/settings';
import { he } from '@/src/strings/he';
import { colors, radius, spacing } from '@/src/theme';

const rangeOptions = (Object.keys(he.profile.range) as StatRange[]).map((k) => ({ key: k, label: he.profile.range[k] }));

export default function Profile() {
  const profile = useData((s) => s.profile);
  const workouts = useData((s) => s.workouts);
  const measurements = useData((s) => s.measurements);
  const [uploading, setUploading] = useState(false);
  const [range, setRange] = useState<StatRange>('week');
  const weekStart = useSettings((s) => s.weekStart);
  const count = useMemo(() => countWorkouts(workouts, range, new Date(), weekStart), [workouts, range, weekStart]);
  const last = useMemo(() => lastWorkout(workouts), [workouts]);

  const weights = measurements.filter((m) => m.weight_kg != null);
  const currentWeight = weights[0]?.weight_kg ?? null;
  const currentHeight = measurements.find((m) => m.height_cm != null)?.height_cm ?? profile?.height_cm ?? null;

  if (!profile) return null;

  const withSpinner = async (fn: () => Promise<unknown>) => {
    setUploading(true);
    try {
      await fn();
    } catch (e) {
      Alert.alert(he.common.error, e instanceof Error ? e.message : String(e));
    } finally {
      setUploading(false);
    }
  };

  // No photo yet → straight to the picker; otherwise offer change / delete.
  const onAvatarPress = () => {
    if (!profile.avatar_url) return void withSpinner(pickAndUploadAvatar);
    ActionSheetIOS.showActionSheetWithOptions(
      {
        options: [he.profile.changePhoto, he.profile.deletePhoto, he.common.cancel],
        destructiveButtonIndex: 1,
        cancelButtonIndex: 2,
      },
      (i) => {
        if (i === 0) void withSpinner(pickAndUploadAvatar);
        if (i === 1) void withSpinner(removeAvatar);
      },
    );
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

  return (
    <Screen>
      {/* header: avatar beside the name, settings at the end (left under RTL) */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <Pressable onPress={onAvatarPress} accessibilityLabel={he.profile.changePhoto} style={{ width: 76, height: 76, borderRadius: 38, overflow: 'hidden', borderWidth: 3, borderColor: colors.primary, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface }}>
          {uploading ? (
            <ActivityIndicator color={colors.primaryText} />
          ) : profile.avatar_url ? (
            <Image source={{ uri: profile.avatar_url }} style={{ width: '100%', height: '100%' }} />
          ) : (
            <RaccoonLogo size={56} />
          )}
        </Pressable>
        <View style={{ flex: 1, gap: 2 }}>
          <T variant="h2" numberOfLines={2}>
            {profile.full_name}
          </T>
          <T muted numberOfLines={1}>
            @{profile.username}
          </T>
        </View>
        <Pressable onPress={() => router.push('/settings')} hitSlop={12} accessibilityLabel={he.profile.settings}>
          <SymbolView name={{ ios: 'gearshape', android: 'settings', web: 'settings' }} tintColor={colors.text} size={26} />
        </Pressable>
      </View>

      {/* stats: workout count for the chosen range, and the last workout */}
      <View style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <StatTile label={`${he.profile.workouts} ${he.profile.range[range]}`}>
            <T variant="display" style={{ color: colors.primaryText }}>
              {count}
            </T>
          </StatTile>
          <StatTile label={last ? `${he.profile.lastWorkout} · ${formatDate(last.started_at)}` : he.profile.lastWorkout}>
            <T variant="h2" numberOfLines={2}>
              {last ? last.program_name_snapshot : he.profile.never}
            </T>
          </StatTile>
        </View>
        <Chips options={rangeOptions} value={range} onChange={(k) => k && setRange(k)} />
      </View>

      {/* measures */}
      <Section title={he.profile.measures}>
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <MeasureCard label={he.auth.weight} value={currentWeight} unit={he.common.kg} onPress={() => promptMeasure('weight')} />
          <MeasureCard label={he.auth.height} value={currentHeight} unit={he.common.cm} onPress={() => promptMeasure('height')} />
        </View>
        {weights.length > 1 ? (
          <WeightChart
            points={weights
              .slice(0, 20)
              .reverse()
              .map((m) => ({ value: m.weight_kg as number, date: m.measured_at }))}
          />
        ) : null}
      </Section>
    </Screen>
  );
}

/** Half-width stat card: `children` on top, a small muted label underneath. */
function StatTile({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        padding: spacing.lg,
        gap: spacing.xs,
        borderWidth: 1,
        borderColor: colors.border,
        justifyContent: 'space-between',
      }}>
      <View style={{ gap: 2 }}>{children}</View>
      <T variant="small" muted>
        {label}
      </T>
    </View>
  );
}

function MeasureCard({ label, value, unit, onPress }: { label: string; value: number | null; unit: string; onPress: () => void }) {
  return (
    <Card
      style={{ flex: 1 }}
      onPress={onPress}
      accessibilityLabel={`${he.a11y.editMeasure(label)}: ${value != null ? `${value} ${unit}` : he.settings.notSet}`}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
        <T variant="small" muted style={{ flexShrink: 1 }}>
          {label}
        </T>
        <Icon name="edit" size={12} color={colors.textMuted} />
      </View>
      <T variant="h2">{value != null ? `${value} ${unit}` : '—'}</T>
    </Card>
  );
}
