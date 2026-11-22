import { tr } from '../../strings';
import type { Goal, Level } from '../../types/models';

// 'pro' stays valid in the DB for older profiles, but isn't offered any more.
export const levelOptions = (['beginner', 'intermediate', 'advanced'] as Level[]).map((k) => ({ key: k, label: tr.level[k] }));
export const goalOptions = (Object.keys(tr.goal) as Goal[]).map((k) => ({ key: k, label: tr.goal[k] }));
export const dayOptions = tr.weekDay.map((label, i) => ({ key: String(i), label }));
