import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Profile, Program, Workout } from '../../types/models';
import { failedItemCount, useData } from '../data';

// ---------- fake Supabase ----------
// Writes (upsert / update / delete) are recorded and resolve with the next queued result.
// Reads (the pull in sync) return rows from `mockServer`, optionally waiting on `mockPullGate`.
type Err = { message?: string; code?: string } | null;
type Write = { method: string; table: string; payload?: any; filter?: any; options?: any };

const mockWrites: Write[] = [];
const mockWriteResults: { error: Err }[] = [];
const mockReads: string[] = [];
const mockServer: Record<string, any[]> = {};
let mockPullError: Err = null;
let mockPullGate: Promise<void> | null = null;

jest.mock('../../lib/supabase', () => {
  const write = (w: any) => {
    mockWrites.push(w);
    return Promise.resolve(mockWriteResults.shift() ?? { error: null });
  };
  // the pull reads page by page: `range` / `limit` / `gt('id', …)` are applied so paging ends
  const read = async (table: string, single: boolean, page: { from?: number; to?: number; limit?: number; afterId?: string }) => {
    mockReads.push(table);
    if (mockPullGate) await mockPullGate;
    if (mockPullError) return { data: null, error: mockPullError };
    let rows = mockServer[table] ?? [];
    if (page.afterId != null) rows = rows.filter((r) => String(r.id) > page.afterId!);
    if (page.from != null) rows = rows.slice(page.from, page.to! + 1);
    if (page.limit != null) rows = rows.slice(0, page.limit);
    return { data: single ? (rows[0] ?? null) : rows, error: null };
  };
  const from = (table: string) => ({
    upsert: (rows: any, options: any) => write({ method: 'upsert', table, payload: rows, options }),
    update: (patch: any) => ({ match: (filter: any) => write({ method: 'update', table, payload: patch, filter }) }),
    delete: () => ({ eq: (col: string, val: string) => write({ method: 'delete', table, filter: { [col]: val } }) }),
    select: () => {
      const page: { from?: number; to?: number; limit?: number; afterId?: string } = {};
      const q: any = {
        eq: () => q,
        order: () => q,
        // an incremental pull filters by updated_at; the fake ignores it and returns every row (harmless)
        gt: (col: string, val: string) => {
          if (col === 'id') page.afterId = val;
          return q;
        },
        range: (from: number, to: number) => {
          page.from = from;
          page.to = to;
          return q;
        },
        limit: (n: number) => {
          page.limit = n;
          return q;
        },
        maybeSingle: () => read(table, true, page),
        then: (ok: any, bad: any) => read(table, false, page).then(ok, bad),
      };
      return q;
    },
  });
  // a signed-in user: the outbox only sends with a session
  const auth = { getSession: async () => ({ data: { session: {} } }) };
  return { supabase: { from, auth } };
});

const NETWORK_DOWN = { error: { message: 'TypeError: Network request failed' } };

/** Lets the background sync started by a mutation run to completion. */
const settle = async () => {
  for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 0));
};

const gate = () => {
  let open!: () => void;
  mockPullGate = new Promise<void>((r) => (open = r));
  return () => {
    mockPullGate = null;
    open();
  };
};

const store = () => useData.getState();
const queued = () => store().outbox.map((o) => `${o.kind}:${o.table}`);
const writesTo = (table: string, method = 'upsert') => mockWrites.filter((w) => w.table === table && w.method === method);

// ---------- fixtures ----------
const profile: Profile = {
  id: 'u1',
  full_name: 'אורי',
  username: 'ori',
  birth_date: '2000-01-01',
  gender: 'male',
  height_cm: 175,
  level: 'beginner',
  goal: 'muscle',
  avatar_url: null,
};

const program = (id = 'p1', nickname = 'Push A'): Program => ({
  id,
  nickname,
  notes: 'יום חזה',
  updated_at: '',
  exercises: [
    {
      id: 'pe1',
      exercise_id: 'bench',
      order_index: 0,
      sets: 3,
      reps_min: 8,
      reps_max: 12,
      weight_kg: 62.5,
      rest_seconds: 90,
      timer_enabled: true,
      youtube_url: null,
      notes: null,
      set_details: [
        { set_index: 0, reps_min: 10, reps_max: 10, weight_kg: 50, note: 'חימום' },
        { set_index: 2, reps_min: 6, reps_max: 6, weight_kg: 70, note: null },
      ],
    },
    {
      id: 'pe2',
      exercise_id: 'fly',
      order_index: 1,
      sets: 2,
      reps_min: 12,
      reps_max: 15,
      weight_kg: null,
      rest_seconds: 60,
      timer_enabled: false,
      youtube_url: 'https://youtu.be/abcdefghijk',
      notes: 'לאט',
      set_details: [],
    },
  ],
});

const workout: Workout = {
  id: 'w1',
  program_id: 'p1',
  program_name_snapshot: 'Push A',
  started_at: '2026-11-20T10:00:00.000Z',
  finished_at: '2026-11-20T11:00:00.000Z',
  duration_sec: 3600,
  note: 'אימון טוב',
  sets: [
    { id: 's1', exercise_id: 'bench', exercise_name_snapshot: 'לחיצת חזה', exercise_order: 0, set_index: 0, reps: 10, weight_kg: 62.5, completed: true, note: null },
    { id: 's2', exercise_id: 'bench', exercise_name_snapshot: 'לחיצת חזה', exercise_order: 0, set_index: 1, reps: 8, weight_kg: 62.5, completed: true, note: 'קשה' },
    { id: 's3', exercise_id: 'fly', exercise_name_snapshot: 'פרפר', exercise_order: 1, set_index: 0, reps: null, weight_kg: null, completed: false, note: null },
  ],
};

beforeEach(() => {
  mockWrites.length = 0;
  mockWriteResults.length = 0;
  mockReads.length = 0;
  for (const k of Object.keys(mockServer)) delete mockServer[k];
  mockPullError = null;
  mockPullGate = null;
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  store().reset();
  store().bindUser('u1');
});

afterEach(async () => {
  mockPullGate = null;
  await settle();
  jest.restoreAllMocks();
});

// ---------- 1. every action changes local data and queues the right ops ----------
describe('actions', () => {
  it('saveProgram puts the program first locally and queues the 4 ops in a safe order', () => {
    store().saveProgram(program('p0', 'Old'));
    store().saveProgram(program());

    const saved = store().programs[0];
    expect(saved.id).toBe('p1');
    expect(saved.updated_at).not.toBe('');
    expect(store().programs.map((p) => p.id)).toEqual(['p1', 'p0']);

    const ops = store().outbox.slice(-4);
    expect(ops.map((o) => `${o.kind}:${o.table}`)).toEqual([
      'upsert:programs',
      'delete:program_exercises',
      'upsert:program_exercises',
      'upsert:program_sets',
    ]);
    expect(ops[0]).toMatchObject({ rows: [{ id: 'p1', user_id: 'u1', nickname: 'Push A', notes: 'יום חזה' }] });
    expect(ops[1]).toMatchObject({ column: 'program_id', value: 'p1' });
    expect(ops[2]).toMatchObject({ rows: [{ id: 'pe1', program_id: 'p1', order_index: 0 }, { id: 'pe2', order_index: 1 }] });
    expect(ops[3]).toMatchObject({
      onConflict: 'program_exercise_id,set_index',
      rows: [
        { program_exercise_id: 'pe1', set_index: 0, weight_kg: 50 },
        { program_exercise_id: 'pe1', set_index: 2, weight_kg: 70 },
      ],
    });
  });

  it('saving an existing program replaces it instead of duplicating it', () => {
    store().saveProgram(program('p1', 'v1'));
    store().saveProgram(program('p2'));
    store().saveProgram(program('p1', 'v2'));
    expect(store().programs.map((p) => `${p.id}:${p.nickname}`)).toEqual(['p1:v2', 'p2:Push A']);
  });

  it('order_index sent to the server follows the on-screen order, not stale values', () => {
    const p = program();
    p.exercises.reverse(); // user moved "fly" to the top; order_index fields are now stale (1, 0)
    store().saveProgram(p);
    const exOp = store().outbox.find((o) => o.kind === 'upsert' && o.table === 'program_exercises');
    expect(exOp).toMatchObject({ rows: [{ id: 'pe2', order_index: 0 }, { id: 'pe1', order_index: 1 }] });
  });

  it('deleteProgram removes it locally and queues a delete', () => {
    store().saveProgram(program());
    store().deleteProgram('p1');
    expect(store().programs).toEqual([]);
    expect(store().outbox.at(-1)).toMatchObject({ kind: 'delete', table: 'programs', column: 'id', value: 'p1' });
  });

  it('addWorkout adds it locally and queues the workout and its sets', () => {
    store().addWorkout(workout);
    expect(store().workouts[0]).toBe(workout);
    expect(queued()).toEqual(['upsert:workouts', 'upsert:workout_sets']);
    const [w, sets] = store().outbox as any[];
    const { sets: _s, ...workoutFields } = workout;
    expect(w.rows).toEqual([{ ...workoutFields, user_id: 'u1' }]);
    expect(sets.rows).toHaveLength(3);
    expect(sets.rows.every((s: any) => s.workout_id === 'w1')).toBe(true);
  });

  it('workout and set notes update locally and queue an update', () => {
    store().addWorkout(workout);
    store().updateWorkoutNote('w1', 'חדש');
    store().updateWorkoutSetNote('w1', 's3', 'כאב בכתף');
    const w = store().workouts[0];
    expect(w.note).toBe('חדש');
    expect(w.sets.find((s) => s.id === 's3')!.note).toBe('כאב בכתף');
    expect(store().outbox.slice(-2)).toMatchObject([
      { kind: 'update', table: 'workouts', match: { id: 'w1' }, patch: { note: 'חדש' } },
      { kind: 'update', table: 'workout_sets', match: { id: 's3' }, patch: { note: 'כאב בכתף' } },
    ]);
  });

  it('deleteWorkout removes it locally and queues a delete', () => {
    store().addWorkout(workout);
    store().deleteWorkout('w1');
    expect(store().workouts).toEqual([]);
    expect(store().outbox.at(-1)).toMatchObject({ kind: 'delete', table: 'workouts', value: 'w1' });
  });

  it('addMeasurement with a height also updates the profile height', () => {
    store().setProfile(profile);
    store().addMeasurement({ weight_kg: 80, height_cm: 180 });
    expect(store().measurements[0]).toMatchObject({ user_id: 'u1', weight_kg: 80, height_cm: 180 });
    expect(store().profile!.height_cm).toBe(180);
    expect(queued()).toEqual(['upsert:body_measurements', 'update:profiles']);
    expect(store().outbox[1]).toMatchObject({ match: { id: 'u1' }, patch: { height_cm: 180 } });
  });

  it('addMeasurement with only a weight leaves the profile alone', () => {
    store().setProfile(profile);
    store().addMeasurement({ weight_kg: 79 });
    expect(store().profile!.height_cm).toBe(175);
    expect(queued()).toEqual(['upsert:body_measurements']);
  });

  it('updateProfile patches locally and queues; without a profile it does nothing', () => {
    store().updateProfile({ goal: 'cut' });
    expect(store().outbox).toEqual([]);

    store().setProfile(profile);
    store().updateProfile({ goal: 'cut' });
    expect(store().profile!.goal).toBe('cut');
    expect(store().outbox[0]).toMatchObject({ kind: 'update', table: 'profiles', match: { id: 'u1' }, patch: { goal: 'cut' } });
  });

  it('addCustomExercise returns an exercise owned by the user', () => {
    const e = store().addCustomExercise({ name_he: 'מתח רחב', muscle_group: 'back' });
    expect(e).toMatchObject({ name_he: 'מתח רחב', is_custom: true, owner_id: 'u1' });
    expect(store().exercises).toContainEqual(e);
    expect(store().outbox[0]).toMatchObject({ kind: 'upsert', table: 'exercises', rows: [e] });
  });

  it('queued ops reach the server in the order they were made', async () => {
    store().addWorkout(workout);
    await settle();
    store().deleteWorkout('w1');
    await settle();
    expect(mockWrites.map((w) => `${w.method}:${w.table}`)).toEqual([
      'upsert:workouts',
      'upsert:workout_sets',
      'delete:workouts',
    ]);
    expect(store().outbox).toEqual([]);
  });
});

// ---------- 2. round trip: local shape -> DB rows -> local shape ----------
const withCardio = <T extends { duration_sec?: number | null; distance_m?: number | null }>(x: T) => ({
  ...x,
  duration_sec: x.duration_sec ?? null,
  distance_m: x.distance_m ?? null,
});

describe('round trip through the server', () => {
  it('a saved program comes back from the pull unchanged (numeric strings, shuffled order)', async () => {
    store().saveProgram(program());
    const saved = store().programs[0];
    await settle();

    const [programRow] = writesTo('programs')[0].payload;
    const exRows = writesTo('program_exercises')[0].payload;
    const setRows = writesTo('program_sets')[0].payload;
    // Postgres numeric columns come back as strings; PostgREST does not guarantee child order.
    mockServer.programs = [
      {
        ...programRow,
        updated_at: saved.updated_at,
        program_exercises: [...exRows].reverse().map((e: any) => ({
          ...e,
          weight_kg: e.weight_kg == null ? null : String(e.weight_kg),
          program_sets: setRows
            .filter((s: any) => s.program_exercise_id === e.id)
            .reverse()
            .map((s: any) => ({ ...s, weight_kg: s.weight_kg == null ? null : String(s.weight_kg) })),
        })),
      },
    ];

    await store().sync();
    // the pull fills in the cardio columns (empty for strength exercises)
    expect(store().programs).toEqual([{ ...saved, exercises: saved.exercises.map(withCardio) }]);
  });

  it('a saved workout comes back from the pull unchanged', async () => {
    store().addWorkout(workout);
    await settle();

    const [workoutRow] = writesTo('workouts')[0].payload;
    const setRows = writesTo('workout_sets')[0].payload;
    mockServer.workouts = [
      {
        ...workoutRow,
        created_at: 'x',
        updated_at: 'y',
        workout_sets: [...setRows].reverse().map((s: any) => ({ ...s, weight_kg: s.weight_kg == null ? null : String(s.weight_kg) })),
      },
    ];

    await store().sync();
    expect(store().workouts).toEqual([{ ...workout, sets: workout.sets.map(withCardio) }]);
  });

  it('measurement numbers from the server become real numbers', async () => {
    mockServer.body_measurements = [{ id: 'm1', user_id: 'u1', weight_kg: '80.5', height_cm: null, measured_at: 'z' }];
    await store().sync();
    expect(store().measurements).toEqual([{ id: 'm1', user_id: 'u1', weight_kg: 80.5, height_cm: null, measured_at: 'z' }]);
  });

  it('a pull with no profile row keeps the local profile', async () => {
    store().setProfile(profile);
    await store().sync();
    expect(store().profile).toEqual(profile);
    expect(store().lastSyncAt).not.toBeNull();
  });
});

// ---------- 3. sync rules ----------
describe('sync', () => {
  it('offline: keeps the queue and the local data, and does not pull', async () => {
    mockWriteResults.push(NETWORK_DOWN);
    store().addWorkout(workout);
    await settle();
    expect(queued()).toEqual(['upsert:workouts', 'upsert:workout_sets']);
    expect(store().workouts).toEqual([workout]);
    expect(mockReads).toEqual([]);
  });

  it('back online: the next sync sends what was queued', async () => {
    mockWriteResults.push(NETWORK_DOWN);
    store().addWorkout(workout);
    await settle();
    mockWrites.length = 0;

    await store().sync();
    expect(mockWrites.map((w) => `${w.method}:${w.table}`)).toEqual(['upsert:workouts', 'upsert:workout_sets']);
    expect(store().outbox).toEqual([]);
  });

  it('a failed pull keeps local data', async () => {
    store().addWorkout(workout);
    mockPullError = { message: 'boom', code: '500' };
    await settle();
    expect(store().workouts).toEqual([workout]);
    expect(store().lastSyncAt).toBeNull();
  });

  it('does nothing without a signed-in user', async () => {
    store().reset();
    await store().sync();
    expect(mockReads).toEqual([]);
  });

  it('a change made during a pull is not overwritten by older server data', async () => {
    const release = gate();
    const pulling = store().sync();
    await settle(); // pull is now waiting on the server

    mockWriteResults.push(NETWORK_DOWN); // keep the follow-up sync from pulling again
    store().addWorkout(workout); // server (mockServer) has no workouts
    release();
    await pulling;

    expect(store().workouts).toEqual([workout]);
  });

  // Regression: enqueue() calls sync(), which returns early while another sync runs. The change used
  // to sit in the outbox until the next app resume / network change.
  it('a change made during a sync is sent once that sync finishes', async () => {
    const release = gate();
    const pulling = store().sync();
    await settle();

    store().addWorkout(workout);
    release();
    await pulling;
    await settle();

    expect(writesTo('workouts')).toHaveLength(1);
    expect(store().outbox).toEqual([]);
  });

  it('switching user during a pull does not load the old user’s data', async () => {
    mockServer.workouts = [{ ...workout, user_id: 'u1', workout_sets: [] }];
    const release = gate();
    const pulling = store().sync();
    await settle();

    store().bindUser('u2');
    release();
    await pulling;

    expect(store().userId).toBe('u2');
    expect(store().workouts).toEqual([]);
  });

  it('bindUser clears data for a new user and keeps it for the same user', () => {
    mockWriteResults.push(NETWORK_DOWN);
    store().addWorkout(workout);

    store().bindUser('u1');
    expect(store().workouts).toHaveLength(1);

    store().bindUser('u2');
    expect(store().workouts).toEqual([]);
    expect(store().outbox).toEqual([]);
  });

});

// Regression: a change the server refused used to be dropped from the queue, and the next pull then
// replaced local data with the server's, so the program / workout vanished without a message.
describe('changes the server rejects', () => {
  const REJECTED = { error: { message: 'violates foreign key', code: '23503' } };
  const serverProgram = (nickname: string) => ({ id: 'p1', nickname, notes: null, updated_at: '2026-01-01', program_exercises: [] });
  const failedRefs = () => [...new Set(store().failed.map((o) => o.ref))];

  it('are kept (not dropped), and the item stays on the phone through the pull', async () => {
    mockWriteResults.push(REJECTED);
    store().saveProgram(program());
    await settle();

    expect(store().outbox).toEqual([]);
    expect(store().failed.map((o) => `${o.kind}:${o.table}`)).toEqual([
      'upsert:programs',
      'delete:program_exercises',
      'upsert:program_exercises',
      'upsert:program_sets',
    ]);
    expect(store().failed[0].error).toBe('violates foreign key');
    expect(writesTo('programs')).toHaveLength(1); // the held ops were never sent
    expect(mockReads).toContain('programs'); // the pull still ran...
    expect(store().programs.map((p) => p.nickname)).toEqual(['Push A']); // ...and kept the program
    expect(failedItemCount(store().failed)).toBe(1);
  });

  it('are retried at the next sync and cleared once the server accepts them', async () => {
    mockWriteResults.push(REJECTED);
    store().saveProgram(program());
    await settle();

    mockServer.programs = [serverProgram('Push A')];
    await store().sync();

    expect(writesTo('programs')).toHaveLength(2);
    expect(store().failed).toEqual([]);
    expect(store().programs.map((p) => p.updated_at)).toEqual(['2026-01-01']); // server data again
  });

  it('keep the local version even when the server has an older one, while other items update', async () => {
    mockServer.workouts = [
      { ...workout, note: 'ישן', user_id: 'u1', workout_sets: [] },
      { ...workout, id: 'w2', started_at: '2026-11-19T10:00:00.000Z', user_id: 'u1', workout_sets: [] },
    ];
    mockWriteResults.push(NETWORK_DOWN);
    store().addWorkout(workout);
    await settle();

    mockWriteResults.push(REJECTED); // the workout upsert is refused, its sets are held
    await store().sync();

    expect(failedRefs()).toEqual(['workout:w1']);
    expect(store().workouts.map((w) => [w.id, w.note])).toEqual([
      ['w1', 'אימון טוב'], // local version, newest first
      ['w2', 'אימון טוב'], // came from the server
    ]);
  });

  it('later changes to the same item wait behind the rejected one, so they arrive in order', async () => {
    mockServer.programs = [serverProgram('server copy')];
    mockWriteResults.push(REJECTED);
    store().saveProgram(program());
    await settle();

    mockWriteResults.push(REJECTED); // the retried save is refused again
    store().deleteProgram('p1');
    await settle();

    expect(writesTo('programs')).toHaveLength(2); // the save was retried first
    expect(writesTo('programs', 'delete')).toHaveLength(0); // held: the save must go first
    expect(store().outbox).toEqual([]);
    expect(store().failed.at(-1)).toMatchObject({ kind: 'delete', table: 'programs', value: 'p1' });
    expect(store().programs).toEqual([]); // stays deleted on the phone although the server has it
  });

  it('a rejected profile change keeps the local profile', async () => {
    store().setProfile(profile);
    mockServer.profiles = [{ ...profile, goal: null }];
    // a permanent refusal (a missing column, by contrast, is waited out in the outbox)
    mockWriteResults.push({ error: { message: 'new row violates check constraint "profiles_goal_check"', code: '23514' } });
    store().updateProfile({ goal: 'cut' });
    await settle();

    expect(failedRefs()).toEqual(['profile']);
    expect(store().profile?.goal).toBe('cut');
  });

  it('discarding gives up on them and the next pull restores the server version', async () => {
    mockServer.programs = [serverProgram('server copy')];
    mockWriteResults.push(REJECTED);
    store().saveProgram(program());
    await settle();
    expect(store().programs[0].nickname).toBe('Push A');

    store().discardFailed();
    await settle();

    expect(store().failed).toEqual([]);
    expect(store().programs.map((p) => p.nickname)).toEqual(['server copy']);
  });

  it('a new user never inherits them', () => {
    useData.setState({ failed: [{ id: 'x', kind: 'delete', table: 'workouts', column: 'id', value: 'w1', error: 'e' }] });
    store().bindUser('u2');
    expect(store().failed).toEqual([]);
  });
});

// ---------- 5. offline storage: what survives closing and reopening the app ----------
describe('after the app is closed and reopened', () => {
  /** Reads what is on the device, wipes memory, then loads it back the way a fresh launch does. */
  const restart = async () => {
    await settle();
    const onDisk = await AsyncStorage.getItem('plato-data');
    store().reset(); // the app's memory is gone (this also saves the empty state)…
    expect(store().workouts).toEqual([]);
    expect(onDisk).not.toBeNull();
    await AsyncStorage.setItem('plato-data', onDisk!); // …but the device still has what was saved before
    await useData.persist.rehydrate();
  };

  it('workouts logged offline, and the queue of changes to send, are still there', async () => {
    for (let i = 0; i < 5; i++) mockWriteResults.push(NETWORK_DOWN);
    store().saveProgram(program());
    store().addWorkout(workout);
    await settle();
    const queueBefore = queued();
    expect(queueBefore.length).toBeGreaterThan(0);

    await restart();

    expect(store().workouts).toEqual([workout]);
    expect(store().programs.map((p) => p.id)).toEqual(['p1']);
    expect(queued()).toEqual(queueBefore); // same changes, same order
    expect(store().userId).toBe('u1');
  });

  it('once back online, the restored queue is sent and emptied', async () => {
    for (let i = 0; i < 5; i++) mockWriteResults.push(NETWORK_DOWN);
    store().addWorkout(workout);
    await settle();
    await restart();
    mockWriteResults.length = 0; // the network is back
    mockWrites.length = 0;

    await store().sync();
    await settle();

    expect(store().outbox).toEqual([]);
    expect(writesTo('workouts').map((w) => w.payload.id ?? w.payload[0]?.id)).toContain('w1');
    expect(writesTo('workout_sets')).toHaveLength(1);
  });

  it('changes the server rejected are still kept for retry or discard', async () => {
    const rejected = { id: 'x', ref: 'workout:w1', kind: 'delete' as const, table: 'workouts', column: 'id', value: 'w1', error: 'e' };
    useData.setState({ failed: [rejected] });
    await restart();
    expect(store().failed).toEqual([rejected]);
  });

  it('an unfinished sync is not saved as "still syncing", so the next launch can sync', async () => {
    useData.setState({ syncing: true });
    await settle();
    const saved = JSON.parse((await AsyncStorage.getItem('plato-data'))!).state;
    expect(saved).not.toHaveProperty('syncing');
    expect(saved).toHaveProperty('outbox');
    useData.setState({ syncing: false });
  });
});
