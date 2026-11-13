import { he } from '../../strings/he';
import type { Goal, Level } from '../../types/models';

// 'pro' stays valid in the DB for older profiles, but isn't offered any more.
export const levelOptions = (['beginner', 'intermediate', 'advanced'] as Level[]).map((k) => ({ key: k, label: he.level[k] }));
export const goalOptions = (Object.keys(he.goal) as Goal[]).map((k) => ({ key: k, label: he.goal[k] }));
export const dayOptions = he.weekDay.map((label, i) => ({ key: String(i), label }));
export const keepAwakeOptions = (['off', 'on'] as const).map((k) => ({ key: k, label: he.settings.keepAwakeOptions[k] }));
