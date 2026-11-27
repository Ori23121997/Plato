-- Cardio (running, bike, rowing…): a cardio exercise is logged as time and distance instead of reps and weight.
-- Each "set" of a cardio exercise is one segment (e.g. 1 × 30 min run, or 6 × 400 m intervals).
-- Run this once in the Supabase SQL editor BEFORE using the app version with cardio (safe to run again).
-- Without it, a cardio workout is rejected by the server and not saved to your account.

-- Plan targets for the whole exercise (every segment).
alter table public.program_exercises add column if not exists duration_sec int check (duration_sec between 0 and 86400);
alter table public.program_exercises add column if not exists distance_m numeric(8,1) check (distance_m >= 0);

-- What was actually done in each segment.
alter table public.workout_sets add column if not exists duration_sec int check (duration_sec between 0 and 86400);
alter table public.workout_sets add column if not exists distance_m numeric(8,1) check (distance_m >= 0);
