import { Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { Icon } from '@/src/components/Icon';
import { GoalTag, PlanCover } from '@/src/components/PlanCover';
import { Button, Card, Screen, styles, T } from '@/src/components/ui';
import { addPlanToMine, isPlanInMine, usePlanTemplates } from '@/src/features/plans/addPlan';
import { formatClock } from '@/src/lib/units';
import { useUnits } from '@/src/lib/useUnits';
import { useData } from '@/src/stores/data';
import { he } from '@/src/strings/he';
import { colors, radius, spacing } from '@/src/theme';
import type { PlanTemplateExercise } from '@/src/types/models';

/** One ready-made plan: what it is, every day's exercises, and "add to my plans" (an editable copy). */
export default function PlanDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = usePlanTemplates().find((x) => x.id === id);
  const inMine = useData((s) => (t ? isPlanInMine(t, s.programs) : false));
  if (!t) return null;

  return (
    <>
      <Stack.Screen options={{ title: t.name_he }} />
      <Screen edges={[]}>
        <View style={{ borderRadius: radius.lg, overflow: 'hidden' }}>
          <PlanCover plan={t} height={140} />
        </View>
        <View style={[styles.row, { flexWrap: 'wrap' }]}>
          <T variant="bodyBold" style={{ color: colors.primaryText }}>
            {he.level[t.level]}
          </T>
          <T muted style={{ flexShrink: 1 }}>
            · {he.plans.perWeek(t.days_per_week)} · {he.plans.days(t.days.length)}
          </T>
        </View>
        <View style={[styles.row, { flexWrap: 'wrap', gap: spacing.xs }]}>
          {(t.goals ?? []).map((g) => (
            <GoalTag key={g} goal={g} />
          ))}
        </View>
        <T>{t.description_he}</T>
        {inMine ? (
          <View style={[styles.row, { gap: spacing.xs }]}>
            <Icon name="check" size={16} color={colors.success} />
            <T variant="small" style={{ color: colors.success, flexShrink: 1 }}>
              {he.plans.inMine}
            </T>
          </View>
        ) : null}
        <Button variant={inMine ? 'secondary' : 'primary'} title={`+ ${he.plans.add}`} onPress={() => addPlanToMine(t)} />

        {t.days.map((day) => (
          <Card key={day.name}>
            <T variant="h2">{day.name}</T>
            {day.exercises.map((e, i) => (
              <ExerciseLine key={`${e.ex}-${i}`} e={e} first={i === 0} />
            ))}
          </Card>
        ))}
      </Screen>
    </>
  );
}

/** "לחיצת חזה במוט   4 × 6–8" (strength) or "ריצה על הליכון   1 × 30:00 · 5 ק"מ" (cardio). */
function ExerciseLine({ e, first }: { e: PlanTemplateExercise; first: boolean }) {
  const name = useData((s) => s.exercises.find((x) => !x.is_custom && x.name_en === e.ex)?.name_he ?? e.ex);
  const u = useUnits();
  const reps = e.reps_min === e.reps_max ? `${e.reps_min}` : `${e.reps_min}–${e.reps_max}`;
  const target = e.duration_sec
    ? [formatClock(e.duration_sec), e.distance_m ? u.dText(e.distance_m) : null].filter(Boolean).join(' · ')
    : reps;
  return (
    <View
      style={[
        styles.row,
        { justifyContent: 'space-between', paddingVertical: spacing.xs, borderTopWidth: first ? 0 : 1, borderColor: colors.border },
      ]}>
      <T style={{ flex: 1 }}>{name}</T>
      <T variant="bodyBold" style={{ fontVariant: ['tabular-nums'] }}>
        {e.sets} × {target}
      </T>
    </View>
  );
}
