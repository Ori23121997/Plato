import type { Workout } from '../../types/models';
import { computeStats, formatDuration, startOfWeek, workoutVolume, youtubeId } from '../stats';

const w = (startedAt: Date, sets: { reps: number; weight: number; done?: boolean }[] = []): Workout => ({
  id: startedAt.toISOString(),
  program_id: null,
  program_name_snapshot: 'Push A',
  started_at: startedAt.toISOString(),
  finished_at: startedAt.toISOString(),
  duration_sec: 3600,
  note: null,
  sets: sets.map((s, i) => ({
    id: `s${i}`,
    exercise_id: 'e1',
    exercise_name_snapshot: 'Bench',
    exercise_order: 0,
    set_index: i,
    reps: s.reps,
    weight_kg: s.weight,
    completed: s.done ?? true,
    note: null,
  })),
});

// Wednesday 12 Nov 2025, noon (local time)
const now = new Date(2025, 10, 12, 12);

describe('startOfWeek', () => {
  it('starts on Sunday (Israeli week)', () => {
    expect(startOfWeek(now)).toEqual(new Date(2025, 10, 9));
    expect(startOfWeek(new Date(2025, 10, 9, 23))).toEqual(new Date(2025, 10, 9));
  });
});

describe('workoutVolume', () => {
  it('sums reps × weight of completed sets only', () => {
    expect(workoutVolume(w(now, [{ reps: 10, weight: 50 }, { reps: 8, weight: 60 }, { reps: 5, weight: 100, done: false }]))).toBe(980);
  });
});

describe('computeStats', () => {
  it('counts week, month and volume', () => {
    const list = [
      w(new Date(2025, 10, 11), [{ reps: 10, weight: 50 }]), // this week
      w(new Date(2025, 10, 10)), // this week
      w(new Date(2025, 10, 3)), // last week, this month
      w(new Date(2025, 9, 30)), // last month
    ];
    const s = computeStats(list, now);
    expect(s.thisWeek).toBe(2);
    expect(s.thisMonth).toBe(3);
    expect(s.volumeWeek).toBe(500);
    expect(s.last?.started_at).toBe(new Date(2025, 10, 11).toISOString());
  });

  it('counts consecutive-week streak and breaks on a gap', () => {
    const list = [w(new Date(2025, 10, 10)), w(new Date(2025, 10, 3)), w(new Date(2025, 9, 27)), w(new Date(2025, 9, 6))];
    expect(computeStats(list, now).weekStreak).toBe(3);
  });

  it('keeps the streak alive when nothing logged yet this week', () => {
    const list = [w(new Date(2025, 10, 3)), w(new Date(2025, 9, 27))];
    expect(computeStats(list, now).weekStreak).toBe(2);
  });

  it('handles no workouts', () => {
    expect(computeStats([], now)).toEqual({ thisWeek: 0, thisMonth: 0, weekStreak: 0, volumeWeek: 0, last: null });
  });
});

describe('formatDuration', () => {
  it('formats m:ss and h:mm:ss', () => {
    expect(formatDuration(90)).toBe('1:30');
    expect(formatDuration(3725)).toBe('1:02:05');
  });
});

describe('youtubeId', () => {
  it('extracts ids from common URL shapes', () => {
    expect(youtubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(youtubeId('https://youtu.be/dQw4w9WgXcQ?t=10')).toBe('dQw4w9WgXcQ');
    expect(youtubeId('https://youtube.com/shorts/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
  });
  it('returns null for search links', () => {
    expect(youtubeId('https://www.youtube.com/results?search_query=bench+press')).toBeNull();
  });
});
