import { supabase } from '../supabase';

/**
 * Offline-first write queue. Every change is applied to the local store immediately and an Op is
 * queued here. `flushOutbox` replays ops in order when online. All ids are generated on the device,
 * so replaying an op twice is harmless (upsert / delete are idempotent).
 *
 * `ref` names the local item an op belongs to (e.g. "workout:<id>", "profile"). Once one op of an
 * item is rejected, the item's later ops are held back too, so they never reach the server out of order.
 */
type Base = { id: string; table: string; ref?: string };
export type Op = Base &
  (
    | { kind: 'upsert'; rows: Record<string, unknown>[]; onConflict?: string }
    | { kind: 'update'; match: Record<string, unknown>; patch: Record<string, unknown> }
    | { kind: 'delete'; column: string; value: string }
  );

/**
 * done: sent. rejected: refused by the server, or held behind a refused op of the same item.
 * offline: the flush stopped early (no login, network or a temporary server error) and the rest stay queued.
 */
export type FlushResult = { done: string[]; rejected: { id: string; error: string }[]; offline: boolean };

export const HELD = 'held behind an earlier rejected change';

type OpError = { message?: string; code?: string };

/** The database is older than the app: run the missing migration and the queued ops go through. */
const SCHEMA_MISSING = new Set(['PGRST202', 'PGRST204', 'PGRST205', '42703', '42P01', '42883']);

/**
 * Errors that go away by themselves, so the op must be kept and retried later (dropping it loses data):
 * - no code: network failure (offline, timeout);
 * - PGRST30x / HTTP 401: the login token expired or is invalid; it is refreshed before the next sync;
 * - 408 / 429 / 5xx: server timeout, rate limit or outage.
 * - a column, table or function the app expects is missing (a database migration hasn't been run yet):
 *   PGRST204/PGRST205/PGRST202, or Postgres 42703/42P01/42883. The op waits until the migration is run,
 *   instead of the workout being thrown away.
 * Anything else (constraint violation, RLS rejection with a valid login) will fail the same way on every
 * retry, so it does not stop the queue: the op is reported as rejected and kept by the caller (see `data.ts`).
 */
export function isRetryable(error: OpError, status?: number): boolean {
  if (!error.code) return true;
  if (error.code.startsWith('PGRST30')) return true;
  if (SCHEMA_MISSING.has(error.code)) return true;
  if (status === 401 || status === 408 || status === 429) return true;
  return status !== undefined && status >= 500;
}

async function run(op: Op): Promise<{ error: OpError | null; status?: number }> {
  switch (op.kind) {
    case 'upsert':
      if (op.rows.length === 0) return { error: null };
      return supabase.from(op.table).upsert(op.rows, op.onConflict ? { onConflict: op.onConflict } : undefined);
    case 'update':
      return supabase.from(op.table).update(op.patch).match(op.match);
    case 'delete':
      return supabase.from(op.table).delete().eq(op.column, op.value);
  }
}

/**
 * Replays ops in order. Stops at the first retryable failure (the rest stay queued). Ops the server
 * permanently rejects are reported, not dropped: the caller keeps them so the user's data is never lost silently.
 */
export async function flushOutbox(ops: Op[]): Promise<FlushResult> {
  const done: string[] = [];
  const rejected: FlushResult['rejected'] = [];
  if (ops.length === 0) return { done, rejected, offline: false };

  // Without a valid login every write is rejected by RLS, so wait until there is one.
  // getSession() also refreshes an expired token.
  try {
    const { data } = await supabase.auth.getSession();
    if (!data.session) return { done, rejected, offline: true };
  } catch {
    return { done, rejected, offline: true };
  }

  const blocked = new Set<string>();
  for (const op of ops) {
    if (op.ref && blocked.has(op.ref)) {
      rejected.push({ id: op.id, error: HELD });
      continue;
    }
    let error: OpError | null = null;
    let status: number | undefined;
    try {
      ({ error, status } = await run(op));
    } catch (e) {
      error = { message: String(e) };
    }
    if (error && isRetryable(error, status)) {
      if (error.code && SCHEMA_MISSING.has(error.code))
        console.warn(`[sync] ${op.table} is missing a column or table; run the latest migration. Kept for later:`, error.message);
      return { done, rejected, offline: true };
    }
    if (error) {
      console.warn(`[sync] server rejected ${op.kind} ${op.table}:`, error.message);
      rejected.push({ id: op.id, error: error.message ?? error.code ?? 'rejected' });
      if (op.ref) blocked.add(op.ref);
    } else done.push(op.id);
  }
  return { done, rejected, offline: false };
}

/** An Op before it gets its queue id (distributive Omit keeps the union intact). */
export type OpInput = Op extends infer O ? (O extends Op ? Omit<O, 'id'> : never) : never;
