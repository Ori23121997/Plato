import type { Workout } from '../../../types/models';
import { FULL_PULL_EVERY_MS, fetchAll, fetchAllIds, mergeWorkouts, needsFullPull, nextCursor } from '../pull';

const w = (id: string, started_at: string, note: string | null = null, setCount = 0): Workout => ({
  id,
  program_id: null,
  program_name_snapshot: 'A',
  started_at,
  finished_at: started_at,
  duration_sec: 0,
  note,
  sets: Array.from({ length: setCount }, (_, i) => ({
    id: `${id}-${i}`,
    exercise_id: 'e',
    exercise_name_snapshot: 'x',
    exercise_order: 0,
    set_index: i,
    reps: 5,
    weight_kg: 50,
    completed: true,
    note: null,
  })),
});

describe('fetchAll', () => {
  it('reads every page past the 1000-row limit', async () => {
    const rows = Array.from({ length: 2500 }, (_, i) => i);
    const calls: [number, number][] = [];
    const res = await fetchAll<number>(async (from, to) => {
      calls.push([from, to]);
      return { data: rows.slice(from, to + 1), error: null };
    });
    expect(res.data).toHaveLength(2500);
    expect(calls).toEqual([
      [0, 999],
      [1000, 1999],
      [2000, 2999],
    ]);
  });

  it('stops on an exact multiple of the page size with one extra empty read', async () => {
    const rows = Array.from({ length: 4 }, (_, i) => i);
    const res = await fetchAll<number>(async (from, to) => ({ data: rows.slice(from, to + 1), error: null }), 2);
    expect(res.data).toEqual([0, 1, 2, 3]);
  });

  it('returns the error of a failing page', async () => {
    const res = await fetchAll<number>(async () => ({ data: null, error: { message: 'boom' } }));
    expect(res.error?.message).toBe('boom');
  });
});

describe('fetchAllIds', () => {
  it('pages by id, so a row deleted mid-read does not make another id be skipped', async () => {
    let ids = ['a', 'b', 'c', 'd', 'e'];
    const res = await fetchAllIds(async (after, limit) => {
      const page = ids.filter((id) => after == null || id > after).slice(0, limit);
      if (after == null) ids = ids.filter((id) => id !== 'a'); // deleted on another phone after page 1
      return { data: page.map((id) => ({ id })), error: null };
    }, 2);
    expect(res.data.map((r) => r.id)).toEqual(['a', 'b', 'c', 'd', 'e']);
  });
});

describe('needsFullPull', () => {
  const now = Date.parse('2026-06-01T12:00:00Z');
  it('on the first sync and once a day', () => {
    expect(needsFullPull(null, null, now)).toBe(true);
    expect(needsFullPull('2026-06-01T11:00:00Z', null, now)).toBe(true);
    expect(needsFullPull('2026-06-01T11:00:00Z', new Date(now - 1000).toISOString(), now)).toBe(false);
    expect(needsFullPull('2026-06-01T11:00:00Z', new Date(now - FULL_PULL_EVERY_MS).toISOString(), now)).toBe(true);
  });
});

describe('mergeWorkouts', () => {
  const local = [w('a', '2026-01-03T10:00:00Z'), w('b', '2026-01-02T10:00:00Z', null, 3), w('c', '2026-01-01T10:00:00Z')];
  const all = new Set(['a', 'b', 'c']);

  it('replaces edited workouts with the server copy (last save wins), sets included', () => {
    const res = mergeWorkouts(local, [w('b', '2026-01-02T10:00:00+00:00', 'edited on the other phone', 5)], all);
    expect(res.workouts.map((x) => x.id)).toEqual(['a', 'b', 'c']);
    expect(res.workouts[1].note).toBe('edited on the other phone');
    expect(res.workouts[1].sets).toHaveLength(5);
    expect(res.complete).toBe(true);
  });

  it('removes workouts deleted on another device', () => {
    const res = mergeWorkouts(local, [], new Set(['a', 'c']));
    expect(res.workouts.map((x) => x.id)).toEqual(['a', 'c']);
  });

  it('adds workouts from another device, sorted by start time across date formats', () => {
    const res = mergeWorkouts(local, [w('d', '2026-01-02T12:00:00.123456+00:00')], new Set([...all, 'd']));
    expect(res.workouts.map((x) => x.id)).toEqual(['a', 'd', 'b', 'c']);
  });

  it('keeps a new server workout even if the id list was read just before it was added', () => {
    const res = mergeWorkouts([], [w('n', '2026-01-05T10:00:00Z')], new Set());
    expect(res.workouts.map((x) => x.id)).toEqual(['n']);
  });

  it('reports an incomplete history when the server has a workout this device missed', () => {
    const res = mergeWorkouts(local.slice(0, 2), [], all);
    expect(res.workouts.map((x) => x.id)).toEqual(['a', 'b']);
    expect(res.complete).toBe(false);
  });
});

describe('nextCursor', () => {
  it('keeps the previous cursor when nothing changed', () => {
    expect(nextCursor('2026-01-01T00:00:00.000Z', [])).toBe('2026-01-01T00:00:00.000Z');
    expect(nextCursor(null, [])).toBeNull();
  });

  it('moves to the newest change minus the safety margin', () => {
    expect(nextCursor(null, ['2026-01-01T10:00:00+00:00', '2026-01-01T12:00:00.5+00:00'])).toBe('2026-01-01T11:59:00.500Z');
  });

  it('never moves backwards', () => {
    expect(nextCursor('2026-01-02T00:00:00.000Z', ['2026-01-01T12:00:00Z'])).toBe('2026-01-02T00:00:00.000Z');
  });
});
