import type { Workout } from '../../types/models';

const time = (iso: string) => new Date(iso).getTime();

/** How often the app re-reads the whole history anyway, as a safety net for anything the incremental pull missed. */
export const FULL_PULL_EVERY_MS = 24 * 60 * 60 * 1000;

type Page<T> = PromiseLike<{ data: T[] | null; error: { message: string } | null }>;

/** Supabase returns at most 1000 rows per request; read every page instead of silently stopping there. */
export async function fetchAll<T>(
  page: (from: number, to: number) => Page<T>,
  pageSize = 1000,
): Promise<{ data: T[]; error: { message: string } | null }> {
  const all: T[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await page(from, from + pageSize - 1);
    if (error) return { data: all, error };
    all.push(...(data ?? []));
    if (!data || data.length < pageSize) return { data: all, error: null };
  }
}

/**
 * Like fetchAll, but each page starts after the last id seen (`page` must order by id and filter `id > afterId`).
 * Unlike offsets, rows deleted meanwhile can't shift the pages and make an existing id be skipped.
 */
export async function fetchAllIds(
  page: (afterId: string | null, limit: number) => Page<{ id: string }>,
  pageSize = 1000,
): Promise<{ data: { id: string }[]; error: { message: string } | null }> {
  const all: { id: string }[] = [];
  for (let after: string | null = null; ; ) {
    const { data, error } = await page(after, pageSize);
    if (error) return { data: all, error };
    all.push(...(data ?? []));
    if (!data || data.length < pageSize) return { data: all, error: null };
    after = data[data.length - 1].id;
  }
}

/** Whether this sync should ignore the cursor and read the whole history. */
export function needsFullPull(cursor: string | null, lastFullPullAt: string | null, now = Date.now()): boolean {
  return !cursor || !lastFullPullAt || now - time(lastFullPullAt) >= FULL_PULL_EVERY_MS;
}

/**
 * Applies an incremental pull to the local history.
 * - `changed`: workouts created or edited on the server since the last pull. They replace local copies:
 *   the pull only runs when nothing local is waiting to upload, so the server copy is the newest one.
 * - `serverIds`: every workout id the server still has, so workouts deleted on another device disappear here.
 * Sorted newest first by start time (dates are compared as times: device and server format them differently).
 * `complete` is false when the server has a workout this device still doesn't: the next pull must be a full one.
 */
export function mergeWorkouts(
  local: Workout[],
  changed: Workout[],
  serverIds: Set<string>,
): { workouts: Workout[]; complete: boolean } {
  const byId = new Map(local.filter((w) => serverIds.has(w.id)).map((w) => [w.id, w]));
  for (const w of changed) byId.set(w.id, w);
  let complete = true;
  for (const id of serverIds) if (!byId.has(id)) complete = false;
  const workouts = [...byId.values()].sort((a, b) => time(b.started_at) - time(a.started_at));
  return { workouts, complete };
}

/**
 * Where the next incremental pull starts: the newest server `updated_at` seen, minus a safety margin so a
 * row written by a transaction that committed slightly late is not skipped (re-reading a few rows is harmless).
 * Never moves backwards.
 */
export function nextCursor(previous: string | null, changedUpdatedAt: string[], marginMs = 60_000): string | null {
  const newest = changedUpdatedAt.reduce((max, t) => {
    const ms = time(t);
    return Number.isFinite(ms) && ms > max ? ms : max;
  }, -Infinity);
  if (!Number.isFinite(newest)) return previous;
  const next = newest - marginMs;
  return previous && time(previous) >= next ? previous : new Date(next).toISOString();
}
