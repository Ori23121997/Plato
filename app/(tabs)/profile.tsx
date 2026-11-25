import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { ReactNode, useMemo, useState } from 'react';
import { ActionSheetIOS, ActivityIndicator, Alert, Image, Pressable, View } from 'react-native';

import { Icon } from '@/src/components/Icon';
import { PlatoLogo } from '@/src/components/PlatoLogo';
import { Card, Chips, Section, Screen, T } from '@/src/components/ui';
import { WeightChart } from '@/src/components/WeightChart';
import { pickAndUploadAvatar, removeAvatar } from '@/src/features/profile/avatar';
import { countWorkouts, formatDate, lastWorkout, StatRange } from '@/src/lib/stats';
import { bodyWeightRange, formatHeight, parseFeetInches } from '@/src/lib/units';
import { useUnits } from '@/src/lib/useUnits';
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
  const u = useUnits();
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

  const imperial = u.units === 'imperial';

  const promptWeight = () => {
    const [min, max] = bodyWeightRange(u.units);
    Alert.prompt(
      `${he.profile.updateWeight} (${u.wUnit})`,
      undefined,
      (text) => {
        const n = Number(text.replace(',', '.'));
        if (!Number.isFinite(n) || n < min || n > max) return Alert.alert(he.common.error, `${min}–${max} ${u.wUnit}`);
        useData.getState().addMeasurement({ weight_kg: u.toKg(n) });
      },
      'plain-text',
      currentWeight != null ? String(u.w(currentWeight)) : '',
      'decimal-pad',
    );
  };

  // Imperial heights are typed as feet and inches, e.g. 5'10" or "5 10".
  const promptHeight = () => {
    Alert.prompt(
      `${he.profile.updateHeight} (${imperial ? he.common.ftIn : he.common.cm})`,
      imperial ? `5'10"` : undefined,
      (text) => {
        const cm = imperial ? parseFeetInches(text) : Number(text.replace(',', '.'));
        if (cm == null || !Number.isFinite(cm) || cm < 50 || cm > 260) {
          return Alert.alert(he.common.error, imperial ? `1'8" – 8'6"` : `50–260 ${he.common.cm}`);
        }
        useData.getState().addMeasurement({ height_cm: cm });
      },
      'plain-text',
      currentHeight != null ? formatHeight(currentHeight, u.units) : '',
      imperial ? 'numbers-and-punctuation' : 'decimal-pad',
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
            <PlatoLogo size={56} />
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
          <MeasureCard label={he.auth.weight} value={currentWeight != null ? u.wText(currentWeight) : null} onPress={promptWeight} />
          <MeasureCard label={he.auth.height} value={currentHeight != null ? u.hText(currentHeight) : null} onPress={promptHeight} />
        </View>
        {weights.length > 1 ? (
          <WeightChart
            points={weights
              .slice(0, 20)
              .reverse()
              .map((m) => ({ value: u.w(m.weight_kg as number), date: m.measured_at }))}
            unit={u.wUnit}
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

function MeasureCard({ label, value, onPress }: { label: string; value: string | null; onPress: () => void }) {
  return (
    <Card style={{ flex: 1 }} onPress={onPress} accessibilityLabel={`${he.a11y.editMeasure(label)}: ${value ?? he.settings.notSet}`}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
        <T variant="small" muted style={{ flexShrink: 1 }}>
          {label}
        </T>
        <Icon name="edit" size={12} color={colors.textMuted} />
      </View>
      <T variant="h2">{value ?? '—'}</T>
    </Card>
  );
}
