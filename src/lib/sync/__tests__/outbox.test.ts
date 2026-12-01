import { flushOutbox, HELD, isRetryable, Op } from '../outbox';

// Each call to supabase.from(...).<method>() resolves with the next queued result.
const mockResults: { error: { message?: string; code?: string } | null; status?: number }[] = [];
const mockCalls: string[] = [];
const mockAuth = { session: {} as object | null };

jest.mock('../../supabase', () => {
  const builder = (table: string) => {
    const resolve = (method: string) => {
      mockCalls.push(`${method}:${table}`);
      return Promise.resolve(mockResults.shift() ?? { error: null });
    };
    return {
      upsert: () => resolve('upsert'),
      update: () => ({ match: () => resolve('update') }),
      delete: () => ({ eq: () => resolve('delete') }),
    };
  };
  return {
    supabase: {
      from: builder,
      auth: { getSession: () => Promise.resolve({ data: { session: mockAuth.session } }) },
    },
  };
});

const ops: Op[] = [
  { id: '1', kind: 'upsert', table: 'workouts', rows: [{ id: 'w1' }] },
  { id: '2', kind: 'upsert', table: 'workout_sets', rows: [{ id: 's1' }] },
  { id: '3', kind: 'update', table: 'workouts', match: { id: 'w1' }, patch: { note: 'קשה' } },
  { id: '4', kind: 'delete', table: 'workouts', column: 'id', value: 'w0' },
];

beforeEach(() => {
  mockResults.length = 0;
  mockCalls.length = 0;
  mockAuth.session = {};
});

it('replays all ops in order when online', async () => {
  const res = await flushOutbox(ops);
  expect(res).toEqual({ done: ['1', '2', '3', '4'], rejected: [], offline: false });
  expect(mockCalls).toEqual(['upsert:workouts', 'upsert:workout_sets', 'update:workouts', 'delete:workouts']);
});

it('stops at the first network failure and keeps the rest queued', async () => {
  mockResults.push({ error: null }, { error: { message: 'TypeError: Network request failed' } });
  const res = await flushOutbox(ops);
  expect(res).toEqual({ done: ['1'], rejected: [], offline: true });
  expect(mockCalls).toHaveLength(2);
});

it('reports an op the server rejects (instead of dropping it) and continues', async () => {
  mockResults.push({ error: { message: 'violates check constraint', code: '23514' } });
  const res = await flushOutbox(ops);
  expect(res).toEqual({
    done: ['2', '3', '4'],
    rejected: [{ id: '1', error: 'violates check constraint' }],
    offline: false,
  });
});

it('after a rejection, holds back the same item’s later ops so they stay in order', async () => {
  const tagged: Op[] = [
    { ...ops[0], ref: 'workout:w1' },
    { ...ops[1], ref: 'workout:w1' },
    { ...ops[3], ref: 'workout:w0' },
    { ...ops[2], ref: 'workout:w1' },
  ];
  mockResults.push({ error: { message: 'violates check constraint', code: '23514' } });
  const res = await flushOutbox(tagged);
  expect(res.done).toEqual(['4']); // the other item still goes through
  expect(res.rejected).toEqual([
    { id: '1', error: 'violates check constraint' },
    { id: '2', error: HELD },
    { id: '3', error: HELD },
  ]);
  expect(mockCalls).toEqual(['upsert:workouts', 'delete:workouts']); // held ops were never sent
});

it('skips empty upserts without a request', async () => {
  const res = await flushOutbox([{ id: 'x', kind: 'upsert', table: 'program_sets', rows: [] }]);
  expect(res.done).toEqual(['x']);
  expect(mockCalls).toHaveLength(0);
});

it('keeps everything queued when the user has no login session', async () => {
  mockAuth.session = null;
  const res = await flushOutbox(ops);
  expect(res).toEqual({ done: [], rejected: [], offline: true });
  expect(mockCalls).toHaveLength(0);
});

it('keeps the op queued when the login token expired', async () => {
  mockResults.push({ error: null }, { error: { message: 'JWT expired', code: 'PGRST303' }, status: 401 });
  const res = await flushOutbox(ops);
  expect(res).toEqual({ done: ['1'], rejected: [], offline: true });
});

it('keeps the op queued during a server outage', async () => {
  mockResults.push({ error: { message: 'Service Unavailable', code: '503' }, status: 503 });
  const res = await flushOutbox(ops);
  expect(res).toEqual({ done: [], rejected: [], offline: true });
});

it('classifies errors', () => {
  expect(isRetryable({ message: 'Network request failed' })).toBe(true);
  expect(isRetryable({ message: 'x', code: '' }, 0)).toBe(true);
  expect(isRetryable({ code: 'PGRST301' }, 401)).toBe(true);
  expect(isRetryable({ code: '57014' }, 500)).toBe(true);
  expect(isRetryable({ code: '' }, 429)).toBe(true);
  expect(isRetryable({ code: '23505' }, 409)).toBe(false);
  expect(isRetryable({ code: '23514' }, 400)).toBe(false);
  expect(isRetryable({ code: '42501' }, 403)).toBe(false);
  // database older than the app (migration not run yet): keep the op
  expect(isRetryable({ code: 'PGRST204' }, 400)).toBe(true);
  expect(isRetryable({ code: '42703' }, 400)).toBe(true);
  expect(isRetryable({ code: 'PGRST205' }, 404)).toBe(true);
});

it('keeps the op queued when the database is missing a column (migration not run yet)', async () => {
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  mockResults.push({ error: null }, { error: { message: "Could not find the 'distance_m' column", code: 'PGRST204' }, status: 400 });
  const res = await flushOutbox(ops);
  expect(res).toEqual({ done: ['1'], rejected: [], offline: true });
  warn.mockRestore();
});
