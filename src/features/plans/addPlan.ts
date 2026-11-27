import { router } from 'expo-router';
import { Alert } from 'react-native';

import builtinPlans from '../../data/builtinPlans.json';
import { useData } from '../../stores/data';
import { he } from '../../strings/he';
import type { PlanTemplate, Program } from '../../types/models';

/** Plans shipped inside the app (scripts/generate-plans.js), so the library works offline and before any sync. */
export const BUILTIN_PLANS = builtinPlans as PlanTemplate[];

/** The ready-made plans: the server's copy when there is one (it can be updated without a new app), else the built-in one. */
export function usePlanTemplates(): PlanTemplate[] {
  const fromServer = useData((s) => s.templates);
  return fromServer.length ? fromServer : BUILTIN_PLANS;
}

/** Copies of a plan are named "short · day", so this tells whether the user already added it. */
export const isPlanInMine = (t: PlanTemplate, programs: Program[]) => programs.some((p) => p.nickname.startsWith(`${t.short_he} · `));

/** "Add to my plans": asks first if a copy already exists, then offers to open the Programs tab to edit it. */
export function addPlanToMine(t: PlanTemplate) {
  if (isPlanInMine(t, useData.getState().programs))
    Alert.alert(t.name_he, he.plans.alreadyAdded, [
      { text: he.common.cancel, style: 'cancel' },
      { text: he.plans.addAgain, onPress: () => addNow(t) },
    ]);
  else addNow(t);
}

function addNow(t: PlanTemplate) {
  const n = useData.getState().addPlanTemplate(t);
  Alert.alert(t.name_he, he.plans.added(n), [
    { text: he.plans.stay, style: 'cancel' },
    {
      text: he.plans.goToMine,
      onPress: () => {
        if (router.canDismiss()) router.dismissAll();
        router.navigate('/programs');
      },
    },
  ]);
}
