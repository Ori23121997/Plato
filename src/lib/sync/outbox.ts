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

export type FlushResult = { done: string[]; offline: boolean };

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

/** Replays ops in order. Stops at the first network failure; drops ops the server rejects. */
export async function flushOutbox(ops: Op[]): Promise<FlushResult> {
  const done: string[] = [];
  for (const op of ops) {
    let error: { message?: string; code?: string } | null = null;
    try {
      ({ error } = await run(op));
    } catch (e) {
      error = { message: String(e) };
    }
    if (error && isNetworkError(error)) return { done, offline: true };
    if (error) console.warn(`[sync] server rejected ${op.kind} ${op.table}:`, error.message);
    done.push(op.id); // success, or a permanent server rejection that retrying won't fix
  }
  return { done, offline: false };
}

/** An Op before it gets its queue id (distributive Omit keeps the union intact). */
export type OpInput = Op extends infer O ? (O extends Op ? Omit<O, 'id'> : never) : never;
