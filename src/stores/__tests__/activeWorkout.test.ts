import AsyncStorage from '@react-native-async-storage/async-storage';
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

// ---------- Tier 2 ----------
const tick = () => new Promise((r) => setTimeout(r, 0));
const sched = Notifications.scheduleNotificationAsync as jest.Mock;
const cancel = Notifications.cancelScheduledNotificationAsync as jest.Mock;
const ex2 = (i: number) => store().session!.exercises[i];

/** Controls Date.now for the duration of `fn`. */
async function atTime(fn: (advance: (ms: number) => void, now: () => number) => Promise<void>) {
  let now = 1_000_000;
  const spy = jest.spyOn(Date, 'now').mockImplementation(() => now);
  try {
    await fn(
      (ms) => {
        now += ms;
      },
      () => now,
    );
  } finally {
    spy.mockRestore();
  }
}

const row: Exercise = { ...bench, id: 'row', name_he: 'חתירה', default_youtube_url: 'https://youtu.be/default0000' };

const pull: Program = {
  id: 'p2',
  nickname: 'Pull',
  notes: null,
  updated_at: '',
  exercises: [
    {
      id: 'pe-a',
      exercise_id: 'row',
      order_index: 0,
      sets: 2,
      reps_min: 10,
      reps_max: 10,
      weight_kg: 40,
      rest_seconds: 60,
      timer_enabled: false,
      youtube_url: 'https://youtu.be/plan0000000',
      notes: null,
      set_details: [{ set_index: 1, reps_min: null, reps_max: null, weight_kg: null, note: 'לאט' }],
    },
    {
      id: 'pe-b',
      exercise_id: 'gone', // deleted from the catalog
      order_index: 1,
      sets: 1,
      reps_min: 12,
      reps_max: 15,
      weight_kg: null,
      rest_seconds: 0,
      timer_enabled: true,
      youtube_url: null,
      notes: null,
      set_details: [],
    },
  ],
};

const done = (id: string, exercise_id: string, reps: number | null, weight_kg: number | null, completed = true) => ({
  id,
  exercise_id,
  exercise_name_snapshot: 'x',
  exercise_order: 0,
  set_index: 0,
  reps,
  weight_kg,
  completed,
  note: null,
});
const past = (id: string, sets: ReturnType<typeof done>[]): Workout => ({ ...history[0], id, sets });

describe('rest timer', () => {
  it('completing a second set restarts the timer and cancels the first notification', async () => {
    sched.mockResolvedValueOnce('n1').mockResolvedValueOnce('n2');
    store().toggleSet(ex().key, ex().sets[0].id);
    await tick();
    expect(store().rest?.notificationId).toBe('n1');

    store().toggleSet(ex().key, ex().sets[1].id);
    await tick();
    expect(cancel).toHaveBeenCalledWith('n1');
    expect(store().rest?.notificationId).toBe('n2');
  });

  it('two timers started back to back keep only the newest notification', async () => {
    await atTime(async (advance) => {
      sched.mockResolvedValueOnce('n1').mockResolvedValueOnce('n2');
      const a = store().startRest(90);
      advance(5);
      const b = store().startRest(90);
      await Promise.all([a, b]);
      expect(store().rest?.notificationId).toBe('n2');
      expect(cancel).toHaveBeenCalledWith('n1'); // the first one must not fire later
    });
  });

  it('addRestTime extends the remaining time and reschedules the notification', async () => {
    await atTime(async (advance, now) => {
      await store().startRest(90);
      advance(30_000); // 60s left
      await store().addRestTime(30);
      expect(store().rest).toMatchObject({ endsAt: now() + 90_000, total: 120 });
      expect(sched).toHaveBeenLastCalledWith(
        expect.objectContaining({ trigger: expect.objectContaining({ seconds: 90 }) }),
      );
      expect(cancel).toHaveBeenCalledWith('notif-1');
    });
  });

  it('addRestTime without a running timer does nothing', async () => {
    await store().addRestTime(30);
    expect(store().rest).toBeNull();
    expect(sched).not.toHaveBeenCalled();
  });

  it('the timer still shows when notifications are not allowed', async () => {
    (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValueOnce({ granted: false });
    (Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValueOnce({ granted: false });
    await store().startRest(60);
    expect(store().rest).toMatchObject({ total: 60, notificationId: null });
    expect(sched).not.toHaveBeenCalled();
  });

  it('the timer still shows when scheduling the notification throws', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    sched.mockRejectedValueOnce(new Error('no'));
    await store().startRest(60);
    expect(store().rest).toMatchObject({ total: 60, notificationId: null });
    warn.mockRestore();
  });

  it('no timer for exercises with the timer off or 0 rest', () => {
    store().start(pull, [row], []);
    store().toggleSet(ex2(0).key, ex2(0).sets[0].id);
    store().toggleSet(ex2(1).key, ex2(1).sets[0].id);
    expect(ex2(0).sets[0].completed).toBe(true);
    expect(ex2(1).sets[0].completed).toBe(true);
    expect(store().rest).toBeNull();
  });

  it('ending the workout cancels the pending notification', async () => {
    await store().startRest(90);
    store().clear();
    expect(cancel).toHaveBeenCalledWith('notif-1');
    expect(store().session).toBeNull();
    expect(store().rest).toBeNull();
  });

  // Regression: the workout tab lets you replace a running workout with a new one. start() used to
  // clear the timer without cancelling it, so the old "rest is over" notification still fired.
  it('starting a new workout cancels the running rest notification', async () => {
    await store().startRest(90);
    store().start(pull, [row], []);
    expect(store().rest).toBeNull();
    expect(cancel).toHaveBeenCalledWith('notif-1');
  });

  it('toggling an unknown set does nothing', () => {
    const before = store().session;
    store().toggleSet(ex().key, 'nope');
    store().toggleSet('nope', ex().sets[0].id);
    expect(store().session).toBe(before);
    expect(store().rest).toBeNull();
  });
});

describe('starting a workout', () => {
  it('weight comes from the per-set plan, then the exercise plan, then last time', () => {
    store().start(pull, [row], [past('h', [done('r', 'row', 8, 50)])]);
    const [a, b] = [ex2(0), ex2(1)];
    // plan weight (40) beats last time (50); a per-set row with nulls falls back to the exercise plan
    expect(a.sets[0]).toMatchObject({ reps: 10, weight_kg: 40, target: '10 × 40 ק"ג', planNote: null });
    expect(a.sets[1]).toMatchObject({ reps: 10, weight_kg: 40, planNote: 'לאט' });
    // nothing planned and no history: empty weight, top of the rep range
    expect(b.sets[0]).toMatchObject({ reps: 15, weight_kg: null, target: '12–15' });
  });

  it('plan video beats the catalog video; a deleted exercise still shows', () => {
    store().start(pull, [row], []);
    expect(ex2(0)).toMatchObject({ name: 'חתירה', youtube_url: 'https://youtu.be/plan0000000' });
    expect(ex2(1)).toMatchObject({ name: '—', youtube_url: null, last: null });
  });

  it('"last time" uses the newest workout with completed sets of that exercise', () => {
    const h = [
      past('newest', [done('a', 'bench', 10, 80, false)]), // bench, but nothing completed
      past('middle', [done('b', 'row', 10, 50)]), // other exercise only
      past('oldest', [done('c', 'bench', 8, 60), done('d', 'bench', 5, 65)]),
    ];
    store().start(program, [bench], h);
    expect(ex().last).toBe('2 סטים, עד 5 × 65 ק"ג'); // heaviest completed set
    expect(ex().sets[0].weight_kg).toBe(65);
  });

  it('the live workout is saved on the device so it survives the app closing', async () => {
    await tick();
    const raw = await AsyncStorage.getItem('plato-active-workout');
    expect(JSON.parse(raw!).state.session.id).toBe(store().session!.id);
  });
});

describe('buildWorkout', () => {
  it('numbers sets in their current order across exercises, including extras', () => {
    store().start(pull, [row], []);
    store().addSet(ex2(0).key); // [s0, s1, extra]
    store().removeSet(ex2(0).key, ex2(0).sets[1].id); // [s0, extra]
    store().updateSet(ex2(0).key, ex2(0).sets[1].id, { reps: 7, weight_kg: 42.5, completed: true });

    const w = store().buildWorkout(null)!;
    expect(w.sets.map((s) => [s.exercise_order, s.set_index])).toEqual([
      [0, 0],
      [0, 1],
      [1, 0],
    ]);
    expect(w.sets[1]).toMatchObject({ exercise_id: 'row', exercise_name_snapshot: 'חתירה', reps: 7, weight_kg: 42.5, completed: true });
    expect(w.sets[2]).toMatchObject({ exercise_id: 'gone', exercise_name_snapshot: '—' });
  });

  it('blank notes become null', () => {
    store().updateSet(ex().key, ex().sets[0].id, { note: '   ' });
    const w = store().buildWorkout('   ')!;
    expect(w.note).toBeNull();
    expect(w.sets[0].note).toBeNull();
  });

  it('duration is measured from the start of the session', () => {
    useActiveWorkout.setState((s) => ({
      session: { ...s.session!, started_at: new Date(Date.now() - 3_600_000).toISOString() },
    }));
    const w = store().buildWorkout(null)!;
    expect(w.duration_sec).toBeGreaterThanOrEqual(3600);
    expect(w.duration_sec).toBeLessThan(3605);
  });

  it('returns null with no active workout', () => {
    store().clear();
    expect(store().buildWorkout('x')).toBeNull();
  });
});
