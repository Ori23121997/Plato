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

/** done: sent. rejected: refused by the server, or held behind a refused op of the same item. */
export type FlushResult = { done: string[]; rejected: { id: string; error: string }[]; offline: boolean };

export const HELD = 'held behind an earlier rejected change';

// PostgREST / Postgres errors carry a code (e.g. "23505", "PGRST116"); network failures don't,
// so a code-less error means "try again later".
const isNetworkError = (err: { code?: string }) => !err.code;

async function run(op: Op) {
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
 * Replays ops in order. Stops at the first network failure (the rest stay queued). Ops the server
 * rejects are reported, not dropped: the caller keeps them so the user's data is never lost silently.
 */
export async function flushOutbox(ops: Op[]): Promise<FlushResult> {
  const done: string[] = [];
  const rejected: FlushResult['rejected'] = [];
  const blocked = new Set<string>();
  for (const op of ops) {
    if (op.ref && blocked.has(op.ref)) {
      rejected.push({ id: op.id, error: HELD });
      continue;
    }
    let error: { message?: string; code?: string } | null = null;
    try {
      ({ error } = await run(op));
    } catch (e) {
      error = { message: String(e) };
    }
    if (error && isNetworkError(error)) return { done, rejected, offline: true };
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
