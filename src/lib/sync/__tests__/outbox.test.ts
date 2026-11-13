import { flushOutbox, Op } from '../outbox';

// Each call to supabase.from(...).<method>() resolves with the next queued result.
const mockResults: { error: { message?: string; code?: string } | null }[] = [];
const mockCalls: string[] = [];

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
  return { supabase: { from: builder } };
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
});

it('replays all ops in order when online', async () => {
  const res = await flushOutbox(ops);
  expect(res).toEqual({ done: ['1', '2', '3', '4'], offline: false });
  expect(mockCalls).toEqual(['upsert:workouts', 'upsert:workout_sets', 'update:workouts', 'delete:workouts']);
});

it('stops at the first network failure and keeps the rest queued', async () => {
  mockResults.push({ error: null }, { error: { message: 'TypeError: Network request failed' } });
  const res = await flushOutbox(ops);
  expect(res).toEqual({ done: ['1'], offline: true });
  expect(mockCalls).toHaveLength(2);
});

it('drops an op the server permanently rejects and continues', async () => {
  mockResults.push({ error: { message: 'violates check constraint', code: '23514' } });
  const res = await flushOutbox(ops);
  expect(res).toEqual({ done: ['1', '2', '3', '4'], offline: false });
});

it('skips empty upserts without a request', async () => {
  const res = await flushOutbox([{ id: 'x', kind: 'upsert', table: 'program_sets', rows: [] }]);
  expect(res.done).toEqual(['x']);
  expect(mockCalls).toHaveLength(0);
});
