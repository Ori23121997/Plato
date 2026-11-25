import * as Notifications from 'expo-notifications';

import type { Exercise, Program, Workout } from '../../types/models';
import { useActiveWorkout } from '../activeWorkout';

const bench: Exercise = {
  id: 'bench',
  name_he: 'לחיצת חזה במוט',
  name_en: 'Barbell Bench Press',
  muscle_group: 'chest',
  equipment: 'מוט',
  default_youtube_url: 'https://www.youtube.com/results?search_query=bench',
  is_custom: false,
  owner_id: null,
};

const program: Program = {
  id: 'p1',
  nickname: 'Push A',
  notes: null,
  updated_at: '',
  exercises: [
    {
      id: 'pe1',
      exercise_id: 'bench',
      order_index: 0,
      sets: 3,
      reps_min: 8,
      reps_max: 10,
      weight_kg: null,
      rest_seconds: 90,
      timer_enabled: true,
      youtube_url: null,
      notes: 'שליטה בירידה',
      set_details: [{ set_index: 2, reps_min: 6, reps_max: 6, weight_kg: 70, note: 'סט כבד' }],
    },
  ],
};

const history: Workout[] = [
  {
    id: 'old',
    program_id: 'p1',
    program_name_snapshot: 'Push A',
    started_at: '2025-11-01T10:00:00Z',
    finished_at: '2025-11-01T11:00:00Z',
    duration_sec: 3600,
    note: null,
    sets: [
      { id: 'a', exercise_id: 'bench', exercise_name_snapshot: 'x', exercise_order: 0, set_index: 0, reps: 10, weight_kg: 60, completed: true, note: null },
      { id: 'b', exercise_id: 'bench', exercise_name_snapshot: 'x', exercise_order: 0, set_index: 1, reps: 8, weight_kg: 62.5, completed: true, note: null },
    ],
  },
];

const store = () => useActiveWorkout.getState();
const ex = () => store().session!.exercises[0];

beforeEach(() => {
  store().clear();
  jest.clearAllMocks();
  store().start(program, [bench], history);
});

it('builds the live session from the plan, per-set overrides and last time', () => {
  const e = ex();
  expect(e.name).toBe('לחיצת חזה במוט');
  expect(e.youtube_url).toBe(bench.default_youtube_url);
  expect(e.sets).toHaveLength(3);
  expect(e.sets[0]).toMatchObject({ reps: 10, weight_kg: 62.5, completed: false }); // weight from last time
  expect(e.sets[2]).toMatchObject({ reps: 6, weight_kg: 70, planNote: 'סט כבד' }); // per-set override
  expect(e.last).toContain('62.5');
});

it('completing a set starts the rest timer and schedules a notification', async () => {
  store().toggleSet(ex().key, ex().sets[0].id);
  expect(ex().sets[0].completed).toBe(true);
  expect(store().rest?.total).toBe(90); // timer state is set synchronously
  await new Promise((r) => setTimeout(r, 0)); // let the async notification scheduling finish
  expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledTimes(1);
  expect(store().rest?.notificationId).toBe('notif-1');
});

it('un-checking a set does not start a timer', () => {
  const id = ex().sets[0].id;
  store().toggleSet(ex().key, id);
  store().skipRest();
  store().toggleSet(ex().key, id);
  expect(store().rest).toBeNull();
});

it('skipRest cancels the scheduled notification', async () => {
  await store().startRest(60);
  store().skipRest();
  expect(store().rest).toBeNull();
  expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith('notif-1');
});

it('buildWorkout produces a history record with notes and order', () => {
  store().updateSet(ex().key, ex().sets[1].id, { completed: true, note: '  להוסיף משקל  ' });
  const w = store().buildWorkout(' קשה ')!;
  expect(w.program_id).toBe('p1');
  expect(w.note).toBe('קשה');
  expect(w.sets).toHaveLength(3);
  expect(w.sets[1]).toMatchObject({ completed: true, note: 'להוסיף משקל', set_index: 1, exercise_order: 0 });
});

it('add and remove sets', () => {
  store().addSet(ex().key);
  expect(ex().sets).toHaveLength(4);
  // added sets are editable "extras" that start from the previous set's values; planned ones aren't
  expect(ex().sets[3]).toMatchObject({ extra: true, reps: ex().sets[2].reps, weight_kg: ex().sets[2].weight_kg });
  expect(ex().sets[0].extra).toBeUndefined();
  store().removeSet(ex().key, ex().sets[3].id);
  expect(ex().sets).toHaveLength(3);
});

it('never produces a negative duration when the phone clock moved backwards', () => {
  const s = store().session!;
  useActiveWorkout.setState({ session: { ...s, started_at: new Date(Date.now() + 3_600_000).toISOString() } });
  const w = store().buildWorkout(null)!;
  expect(w.duration_sec).toBe(0);
  expect(new Date(w.finished_at).getTime()).toBeGreaterThanOrEqual(new Date(w.started_at).getTime());
});

it('a workout in progress survives the app being closed (it is persisted)', () => {
  expect(useActiveWorkout.persist.getOptions().name).toBe('plato-active-workout');
  const saved = useActiveWorkout.persist.getOptions().partialize!(store()) as { session: unknown };
  expect(saved.session).toEqual(store().session); // the whole live session is saved
});
