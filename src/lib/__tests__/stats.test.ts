import type { Workout } from '../../types/models';
import { countWorkouts, formatDuration, lastWorkout, startOfWeek, workoutVolume, youtubeId } from '../stats';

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

describe('countWorkouts', () => {
  const list = [
    w(new Date(2025, 10, 11)), // this week
    w(new Date(2025, 10, 10)), // this week
    w(new Date(2025, 10, 3)), // last week, this month
    w(new Date(2025, 9, 30)), // last month, this year
    w(new Date(2024, 11, 31)), // last year
  ];

  it('counts per time frame', () => {
    expect(countWorkouts(list, 'week', now)).toBe(2);
    expect(countWorkouts(list, 'month', now)).toBe(3);
    expect(countWorkouts(list, 'year', now)).toBe(4);
    expect(countWorkouts(list, 'all', now)).toBe(5);
  });

  it('handles no workouts', () => {
    expect(countWorkouts([], 'week', now)).toBe(0);
    expect(lastWorkout([])).toBeNull();
  });

  it('finds the latest workout', () => {
    expect(lastWorkout(list)?.started_at).toBe(new Date(2025, 10, 11).toISOString());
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
