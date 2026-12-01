import type { Exercise, Program } from '../../types/models';
import { useProgramDraft } from '../programDraft';

const draft = () => useProgramDraft.getState().draft!;
const ids = () => draft().exercises.map((e) => e.exercise_id);
const act = () => useProgramDraft.getState();

const exercise = (id: string): Exercise => ({
  id,
  name_he: id,
  name_en: id,
  muscle_group: 'chest',
  equipment: null,
  default_youtube_url: null,
  is_custom: false,
  owner_id: null,
});

const existing: Program = {
  id: 'p1',
  nickname: 'Push A',
  notes: null,
  updated_at: '2026-01-01T00:00:00.000Z',
  exercises: [
    {
      id: 'pe1',
      exercise_id: 'bench',
      order_index: 0,
      sets: 3,
      reps_min: 8,
      reps_max: 12,
      weight_kg: 60,
      rest_seconds: 90,
      timer_enabled: true,
      youtube_url: null,
      notes: null,
      set_details: [{ set_index: 0, reps_min: 10, reps_max: 10, weight_kg: 50, note: null }],
    },
  ],
};

beforeEach(() => useProgramDraft.setState({ draft: null }));

it('load(null) starts a blank program with a fresh id', () => {
  act().load(null);
  expect(draft()).toMatchObject({ nickname: '', notes: null, exercises: [] });
  const first = draft().id;
  act().load(null);
  expect(draft().id).not.toBe(first);
});

it('editing a loaded program never changes the saved original (deep copy)', () => {
  act().load(existing);
  act().updateExercise('pe1', { sets: 5 });
  draft().exercises[0].set_details[0].weight_kg = 999; // even a direct nested mutation
  expect(existing.exercises[0].sets).toBe(3);
  expect(existing.exercises[0].set_details[0].weight_kg).toBe(50);
});

it('addExercise appends with sensible defaults', () => {
  act().load(existing);
  act().addExercise(exercise('fly'));
  expect(draft().exercises[1]).toMatchObject({
    exercise_id: 'fly',
    order_index: 1,
    sets: 3,
    reps_min: 8,
    reps_max: 12,
    weight_kg: null,
    rest_seconds: 90,
    timer_enabled: true,
    set_details: [],
  });
  expect(draft().exercises[1].id).not.toBe('pe1');
});

it('the same exercise can be added twice as separate entries', () => {
  act().load(null);
  act().addExercise(exercise('bench'));
  act().addExercise(exercise('bench'));
  const [a, b] = draft().exercises;
  expect(a.id).not.toBe(b.id);
  act().removeExercise(a.id);
  expect(draft().exercises.map((e) => e.id)).toEqual([b.id]);
});

it('updateExercise and patch change only their target', () => {
  act().load(existing);
  act().addExercise(exercise('fly'));
  act().updateExercise('pe1', { reps_min: 5, reps_max: 5 });
  act().patch({ nickname: 'Push B' });
  expect(draft().nickname).toBe('Push B');
  expect(draft().exercises[0]).toMatchObject({ reps_min: 5, reps_max: 5, sets: 3 });
  expect(draft().exercises[1]).toMatchObject({ reps_min: 8, reps_max: 12 });
});

describe('moveExercise', () => {
  beforeEach(() => {
    act().load(null);
    ['a', 'b', 'c'].forEach((id) => act().addExercise(exercise(id)));
  });
  const idOf = (exId: string) => draft().exercises.find((e) => e.exercise_id === exId)!.id;

  it('swaps with the neighbour', () => {
    act().moveExercise(idOf('b'), -1);
    expect(ids()).toEqual(['b', 'a', 'c']);
    act().moveExercise(idOf('b'), 1);
    act().moveExercise(idOf('b'), 1);
    expect(ids()).toEqual(['a', 'c', 'b']);
  });

  it('does nothing past the edges or for an unknown id', () => {
    const before = draft();
    act().moveExercise(idOf('a'), -1);
    act().moveExercise(idOf('c'), 1);
    act().moveExercise('nope', 1);
    expect(draft()).toBe(before);
  });

  it('remove, add and move keep the on-screen order', () => {
    act().removeExercise(idOf('a'));
    act().addExercise(exercise('d'));
    act().moveExercise(idOf('d'), -1);
    expect(ids()).toEqual(['b', 'd', 'c']);
    // order_index is stale after edits; saveProgram renumbers from the array order (see data.test.ts)
  });
});

it('edits without a loaded draft are ignored', () => {
  act().patch({ nickname: 'x' });
  act().addExercise(exercise('a'));
  act().moveExercise('a', 1);
  expect(useProgramDraft.getState().draft).toBeNull();
});
