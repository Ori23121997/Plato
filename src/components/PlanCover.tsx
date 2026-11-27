import { useMemo } from 'react';
import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { he } from '../strings/he';
import { colors, radius, spacing } from '../theme';
import type { Goal, PlanTemplate } from '../types/models';
import { coverAccent, planCoverSvg } from './planCoverSvg';
import { T } from './ui';

/** A ready-made plan's picture, full width. Decorative: the plan's name is right next to it. */
export function PlanCover({ plan, height = 120 }: { plan: PlanTemplate; height?: number }) {
  const xml = useMemo(
    () => planCoverSvg({ cover: plan.cover, goal: plan.goals?.[0], daysPerWeek: plan.days_per_week }),
    [plan.cover, plan.goals, plan.days_per_week],
  );
  return (
    <View style={{ height, width: '100%' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <SvgXml xml={xml} width="100%" height={height} />
    </View>
  );
}

/** Small outlined pill: "מסת שריר" / "חיטוב" / "כוח", in the same color as the plan's cover. */
export function GoalTag({ goal }: { goal: Goal }) {
  return (
    <View style={{ borderRadius: radius.pill, borderWidth: 1, borderColor: coverAccent(goal), paddingHorizontal: spacing.sm, paddingVertical: 2 }}>
      <T variant="small" style={{ color: colors.text }}>
        {he.goal[goal]}
      </T>
    </View>
  );
}
