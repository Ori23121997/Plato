// Shapes used by the app. They mirror supabase/migrations/.

export type Gender = 'male' | 'female' | 'other' | 'prefer_not';
export type Level = 'beginner' | 'intermediate' | 'advanced' | 'pro';
export type Goal = 'muscle' | 'cut' | 'strength';
export type Muscle = 'chest' | 'back' | 'legs' | 'shoulders' | 'arms' | 'core' | 'full_body' | 'cardio';

export interface Profile {
  id: string;
  full_name: string;
  username: string;
  birth_date: string; // YYYY-MM-DD
  gender: Gender | null;
  height_cm: number | null;
  level: Level | null;
  goal: Goal | null;
  avatar_url: string | null;
}

export interface Measurement {
  id: string;
  user_id: string;
  weight_kg: number | null;
  height_cm: number | null;
  measured_at: string;
}

/** Cardio exercises are logged as time + distance; everything else as reps + weight. */
export const isCardio = (e: { muscle_group: Muscle } | null | undefined) => e?.muscle_group === 'cardio';

export interface Exercise {
  id: string;
  name_he: string;
  name_en: string;
  muscle_group: Muscle;
  equipment: string | null;
  default_youtube_url: string | null;
  is_custom: boolean;
  owner_id: string | null;
}

export interface ProgramSet {
  set_index: number;
  reps_min: number | null;
  reps_max: number | null;
  weight_kg: number | null;
  note: string | null;
}

export interface ProgramExercise {
  id: string;
  exercise_id: string;
  order_index: number;
  sets: number;
  reps_min: number;
  reps_max: number;
  weight_kg: number | null;
  rest_seconds: number;
  timer_enabled: boolean;
  youtube_url: string | null;
  notes: string | null;
  /** Cardio only: target time and distance for each segment (null = not set). */
  duration_sec?: number | null;
  distance_m?: number | null;
  set_details: ProgramSet[]; // optional per-set overrides
}

/** One exercise of a ready-made plan day. `ex` is the global exercise's English name (`exercises.name_en`). */
export interface PlanTemplateExercise {
  ex: string;
  sets: number;
  reps_min: number;
  reps_max: number;
  rest: number;
  duration_sec?: number | null;
  distance_m?: number | null;
}

/** A ready-made plan from the library (`plan_templates`, read-only). Adding it copies each day into a Program. */
export interface PlanTemplate {
  id: string;
  level: Level;
  sort: number;
  name_he: string;
  /** Prefix for the copied programs' names, e.g. "PPL" → "PPL · פוש". */
  short_he: string;
  description_he: string;
  days_per_week: number;
  days: { name: string; exercises: PlanTemplateExercise[] }[];
  /** What the plan is good for (the library's purpose filter). */
  goals: Goal[];
  /** Which cover picture to draw (`COVERS` in planCoverSvg.ts); unknown or null falls back to the barbell. */
  cover: string | null;
}

export interface Program {
  id: string;
  nickname: string;
  notes: string | null;
  updated_at: string;
  exercises: ProgramExercise[];
}

export interface WorkoutSet {
  id: string;
  exercise_id: string | null;
  exercise_name_snapshot: string;
  exercise_order: number;
  set_index: number;
  reps: number | null;
  weight_kg: number | null;
  /** Cardio only: time and distance done in this segment. */
  duration_sec?: number | null;
  distance_m?: number | null;
  completed: boolean;
  note: string | null;
}

export interface Workout {
  id: string;
  program_id: string | null;
  program_name_snapshot: string;
  started_at: string;
  finished_at: string;
  duration_sec: number;
  note: string | null;
  sets: WorkoutSet[];
}
