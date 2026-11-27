import { supabase } from '../supabase';

/**
 * Offline-first write queue. Every change is applied to the local store immediately and an Op is
 * queued here. `flushOutbox` replays ops in order when online. All ids are generated on the device,
 * so replaying an op twice is harmless (upsert / delete are idempotent).
 */
export type Op =
  | { id: string; kind: 'upsert'; table: string; rows: Record<string, unknown>[]; onConflict?: string }
  | { id: string; kind: 'update'; table: string; match: Record<string, unknown>; patch: Record<string, unknown> }
  | { id: string; kind: 'delete'; table: string; column: string; value: string };

/** `offline`: the flush stopped early and the remaining ops must stay queued for the next sync. */
export type FlushResult = { done: string[]; offline: boolean };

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
 * retry, so the op is dropped instead of blocking the queue forever.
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

/** Replays ops in order. Stops at the first retryable failure; drops ops the server permanently rejects. */
export async function flushOutbox(ops: Op[]): Promise<FlushResult> {
  const done: string[] = [];
  if (ops.length === 0) return { done, offline: false };

  // Without a valid login every write is rejected by RLS (and would be dropped as "permanent"),
  // so wait until there is one. getSession() also refreshes an expired token.
  try {
    const { data } = await supabase.auth.getSession();
    if (!data.session) return { done, offline: true };
  } catch {
    return { done, offline: true };
  }

  for (const op of ops) {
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
      return { done, offline: true };
    }
    if (error) console.warn(`[sync] server rejected ${op.kind} ${op.table}:`, error.message);
    done.push(op.id); // success, or a permanent server rejection that retrying won't fix
  }
  return { done, offline: false };
}

/** An Op before it gets its queue id (distributive Omit keeps the union intact). */
export type OpInput = Op extends infer O ? (O extends Op ? Omit<O, 'id'> : never) : never;
