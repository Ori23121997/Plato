import type { Workout } from '../types/models';

/** Start of the week containing `d`. `weekStart` is 0 = Sunday (the Israeli default) … 6 = Saturday. */
export function startOfWeek(d: Date, weekStart = 0): Date {
  const s = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  s.setDate(s.getDate() - ((s.getDay() - weekStart + 7) % 7));
  return s;
}

export function workoutVolume(w: Workout): number {
  return w.sets.reduce((sum, s) => (s.completed ? sum + (s.reps ?? 0) * (s.weight_kg ?? 0) : sum), 0);
}

/** Total cardio distance (meters) of the completed segments. */
export function workoutDistance(w: Workout): number {
  return w.sets.reduce((sum, s) => (s.completed ? sum + (s.distance_m ?? 0) : sum), 0);
}

export type StatRange = 'week' | 'month' | 'year' | 'all';

/** Number of workouts started in the current week / month / year, or ever. */
export function countWorkouts(workouts: Workout[], range: StatRange, now = new Date(), weekStart = 0): number {
  if (range === 'all') return workouts.length;
  const from =
    range === 'week'
      ? startOfWeek(now, weekStart)
      : range === 'month'
        ? new Date(now.getFullYear(), now.getMonth(), 1)
        : new Date(now.getFullYear(), 0, 1);
  return workouts.filter((w) => new Date(w.started_at).getTime() >= from.getTime()).length;
}

export function lastWorkout(workouts: Workout[]): Workout | null {
  let last: Workout | null = null;
  for (const w of workouts) if (!last || new Date(w.started_at) > new Date(last.started_at)) last = w;
  return last;
}

export function formatDuration(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const mm = String(m).padStart(h ? 2 : 1, '0');
  const ss = String(s).padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('he-IL', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

/** Extracts a YouTube video id from watch / youtu.be / shorts / embed URLs. Search URLs return null. */
export function youtubeId(url: string | null | undefined): string | null {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|v=|\/shorts\/|\/embed\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}
