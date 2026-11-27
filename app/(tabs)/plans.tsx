import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/src/components/Icon';
import { GoalTag, PlanCover } from '@/src/components/PlanCover';
import { Button, Card, Chips, Empty, IconButton, Screen, styles, T } from '@/src/components/ui';
import { addPlanToMine, isPlanInMine, usePlanTemplates } from '@/src/features/plans/addPlan';
import { useData } from '@/src/stores/data';
import { he } from '@/src/strings/he';
import { colors, radius, spacing } from '@/src/theme';
import type { Goal, Level, PlanTemplate } from '@/src/types/models';

type LevelFilter = 'all' | Exclude<Level, 'pro'>;
type GoalFilter = 'all' | Goal;

const levels: { key: LevelFilter; label: string }[] = [
  { key: 'all', label: he.plans.all },
  { key: 'beginner', label: he.level.beginner },
  { key: 'intermediate', label: he.level.intermediate },
  { key: 'advanced', label: he.level.advanced },
];
const goals: { key: GoalFilter; label: string }[] = [
  { key: 'all', label: he.plans.allGoals },
  { key: 'muscle', label: he.goal.muscle },
  { key: 'cut', label: he.goal.cut },
  { key: 'strength', label: he.goal.strength },
];

const matches = (t: PlanTemplate, level: LevelFilter, goal: GoalFilter) =>
  (level === 'all' || t.level === level) && (goal === 'all' || (t.goals ?? []).includes(goal));

/** Tab: the ready-made plans. A filter button next to the title opens level and goal choices in a sheet. */
export default function PlansTab() {
  const templates = usePlanTemplates();
  const programs = useData((s) => s.programs);
  const [level, setLevel] = useState<LevelFilter>('all');
  const [goal, setGoal] = useState<GoalFilter>('all');
  const [filterOpen, setFilterOpen] = useState(false);

  const shown = templates.filter((t) => matches(t, level, goal));
  const active = (level !== 'all' ? 1 : 0) + (goal !== 'all' ? 1 : 0);
  const clear = () => {
    setLevel('all');
    setGoal('all');
  };

  return (
    <Screen>
      <View style={[styles.row, { justifyContent: 'space-between' }]}>
        <T variant="title" style={{ flexShrink: 1 }}>
          {he.plans.title}
        </T>
        <FilterButton active={active} onPress={() => setFilterOpen(true)} />
      </View>

      {shown.length === 0 ? (
        <Empty text={he.plans.noMatch} logo={false}>
          <Button small variant="secondary" title={he.plans.clearFilters} onPress={clear} />
        </Empty>
      ) : (
        shown.map((t) => <PlanCard key={t.id} plan={t} inMine={isPlanInMine(t, programs)} />)
      )}
      <View style={{ height: spacing.xl }} />

      <FilterSheet
        visible={filterOpen}
        onClose={() => setFilterOpen(false)}
        level={level}
        goal={goal}
        setLevel={setLevel}
        setGoal={setGoal}
        onClear={clear}
        count={shown.length}
        active={active}
      />
    </Screen>
  );
}

/** "סינון" pill; filled blue with the number of active filters when any is set. */
function FilterButton({ active, onPress }: { active: number; onPress: () => void }) {
  const fg = active ? colors.onPrimary : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={he.plans.filterA11y(active)}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          gap: spacing.xs,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          borderRadius: radius.pill,
          backgroundColor: active ? colors.primary : colors.surfaceRaised,
          opacity: pressed ? 0.8 : 1,
        },
      ]}>
      <Icon name="filter" size={16} color={fg} />
      <T variant="small" style={{ color: fg, fontWeight: '700' }}>
        {active ? `${he.plans.filter} · ${active}` : he.plans.filter}
      </T>
    </Pressable>
  );
}

function FilterSheet({
  visible,
  onClose,
  level,
  goal,
  setLevel,
  setGoal,
  onClear,
  count,
  active,
}: {
  visible: boolean;
  onClose: () => void;
  level: LevelFilter;
  goal: GoalFilter;
  setLevel: (l: LevelFilter) => void;
  setGoal: (g: GoalFilter) => void;
  onClear: () => void;
  count: number;
  active: number;
}) {
  const { bottom } = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable accessibilityLabel={he.a11y.close} onPress={onClose} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.55)' }} />
        <View
          style={{
            backgroundColor: colors.surface,
            borderTopLeftRadius: radius.lg,
            borderTopRightRadius: radius.lg,
            padding: spacing.lg,
            paddingBottom: bottom + spacing.lg,
            gap: spacing.lg,
          }}>
          <View style={[styles.row, { justifyContent: 'space-between' }]}>
            <T variant="h2" style={{ flexShrink: 1 }}>
              {he.plans.filterTitle}
            </T>
            <IconButton icon="close" label={he.a11y.close} onPress={onClose} />
          </View>
          <View style={{ gap: spacing.sm }}>
            <T variant="bodyBold">{he.plans.level}</T>
            <Chips options={levels} value={level} onChange={(k) => k && setLevel(k)} />
          </View>
          <View style={{ gap: spacing.sm }}>
            <T variant="bodyBold">{he.plans.goal}</T>
            <Chips options={goals} value={goal} onChange={(k) => k && setGoal(k)} />
          </View>
          <Button title={he.plans.showResults(count)} onPress={onClose} disabled={count === 0} />
          {active ? <Button variant="secondary" title={he.plans.clearFilters} onPress={onClear} /> : null}
        </View>
      </View>
    </Modal>
  );
}

function PlanCard({ plan: t, inMine }: { plan: PlanTemplate; inMine: boolean }) {
  return (
    <Card
      style={{ padding: 0, overflow: 'hidden', gap: 0 }}
      accessibilityLabel={t.name_he}
      onPress={() => router.push({ pathname: '/plans/[id]', params: { id: t.id } })}>
      <PlanCover plan={t} />
      <View style={{ padding: spacing.lg, gap: spacing.sm }}>
        <T variant="h2">{t.name_he}</T>
        <View style={[styles.row, { flexWrap: 'wrap' }]}>
          <T variant="small" style={{ color: colors.primaryText }}>
            {he.level[t.level]}
          </T>
          <T variant="small" muted style={{ flexShrink: 1 }}>
            · {he.plans.perWeek(t.days_per_week)} · {he.plans.days(t.days.length)}
          </T>
        </View>
        <View style={[styles.row, { flexWrap: 'wrap', gap: spacing.xs }]}>
          {(t.goals ?? []).map((g) => (
            <GoalTag key={g} goal={g} />
          ))}
        </View>
        <T variant="small" muted numberOfLines={2}>
          {t.description_he}
        </T>
        <View style={[styles.row, { flexWrap: 'wrap', justifyContent: 'space-between' }]}>
          {inMine ? (
            <View style={[styles.row, { gap: spacing.xs, flexShrink: 1 }]}>
              <Icon name="check" size={16} color={colors.success} />
              <T variant="small" style={{ color: colors.success, flexShrink: 1 }}>
                {he.plans.inMine}
              </T>
            </View>
          ) : (
            <View />
          )}
          <Button small variant={inMine ? 'secondary' : 'primary'} title={`+ ${he.plans.add}`} onPress={() => addPlanToMine(t)} />
        </View>
      </View>
    </Card>
  );
}
