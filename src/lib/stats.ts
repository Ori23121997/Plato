import type { Workout } from '../types/models';

/** Start of the week containing `d`. Israeli week: starts on Sunday. */
export function startOfWeek(d: Date): Date {
  const s = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  s.setDate(s.getDate() - s.getDay());
  return s;
}

export function workoutVolume(w: Workout): number {
  return w.sets.reduce((sum, s) => (s.completed ? sum + (s.reps ?? 0) * (s.weight_kg ?? 0) : sum), 0);
}

export interface Stats {
  thisWeek: number;
  thisMonth: number;
  weekStreak: number;
  volumeWeek: number;
  last: Workout | null;
}

export function computeStats(workouts: Workout[], now = new Date()): Stats {
  const weekStart = startOfWeek(now).getTime();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

  let thisWeek = 0;
  let thisMonth = 0;
  let volumeWeek = 0;
  const weeks = new Set<number>();
  let last: Workout | null = null;

  for (const w of workouts) {
    const t = new Date(w.started_at).getTime();
    if (t >= weekStart) {
      thisWeek++;
      volumeWeek += workoutVolume(w);
    }
    if (t >= monthStart) thisMonth++;
    weeks.add(startOfWeek(new Date(t)).getTime());
    if (!last || t > new Date(last.started_at).getTime()) last = w;
  }

  // Consecutive weeks with at least one workout, counting back from this week.
  // If nothing yet this week, the streak is still alive from last week.
  let weekStreak = 0;
  const cursor = startOfWeek(now);
  if (!weeks.has(cursor.getTime())) cursor.setDate(cursor.getDate() - 7);
  while (weeks.has(cursor.getTime())) {
    weekStreak++;
    cursor.setDate(cursor.getDate() - 7);
  }

  return { thisWeek, thisMonth, weekStreak, volumeWeek: Math.round(volumeWeek), last };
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
