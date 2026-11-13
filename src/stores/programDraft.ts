import { create } from 'zustand';

import { clone, newId } from '../lib/id';
import type { Exercise, Program, ProgramExercise } from '../types/models';

/** The program currently open in the editor (shared with the exercise-picker modal). */
interface DraftState {
  draft: Program | null;
  load: (p: Program | null) => void;
  patch: (patch: Partial<Program>) => void;
  addExercise: (e: Exercise) => void;
  updateExercise: (id: string, patch: Partial<ProgramExercise>) => void;
  removeExercise: (id: string) => void;
  moveExercise: (id: string, dir: -1 | 1) => void;
}

export const blankProgram = (): Program => ({
  id: newId(),
  nickname: '',
  notes: null,
  updated_at: new Date().toISOString(),
  exercises: [],
});

export const useProgramDraft = create<DraftState>()((set) => {
  const edit = (fn: (p: Program) => Program) => set((s) => (s.draft ? { draft: fn(s.draft) } : {}));
  return {
    draft: null,
    load: (p) => set({ draft: p ? clone(p) : blankProgram() }),
    patch: (patch) => edit((p) => ({ ...p, ...patch })),
    addExercise: (e) =>
      edit((p) => ({
        ...p,
        exercises: [
          ...p.exercises,
          {
            id: newId(),
            exercise_id: e.id,
            order_index: p.exercises.length,
            sets: 3,
            reps_min: 8,
            reps_max: 12,
            weight_kg: null,
            rest_seconds: 90,
            timer_enabled: true,
            youtube_url: null,
            notes: null,
            set_details: [],
          },
        ],
      })),
    updateExercise: (id, patch) =>
      edit((p) => ({ ...p, exercises: p.exercises.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
    removeExercise: (id) => edit((p) => ({ ...p, exercises: p.exercises.filter((x) => x.id !== id) })),
    moveExercise: (id, dir) =>
      edit((p) => {
        const list = [...p.exercises];
        const i = list.findIndex((x) => x.id === id);
        const j = i + dir;
        if (i < 0 || j < 0 || j >= list.length) return p;
        [list[i], list[j]] = [list[j], list[i]];
        return { ...p, exercises: list };
      }),
  };
});
