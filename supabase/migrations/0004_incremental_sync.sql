-- Incremental sync: the app asks only for workouts whose updated_at is newer than its last pull.
-- Run this once in the Supabase SQL editor (safe to run again).

-- Editing, adding or removing a set counts as a change to its workout, so other devices pick it up.
create or replace function public.touch_parent_workout() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    update public.workouts set updated_at = now() where id = old.workout_id;
  else
    update public.workouts set updated_at = now() where id = new.workout_id;
  end if;
  return null;
end $$;

drop trigger if exists workout_sets_touch_workout on public.workout_sets;
create trigger workout_sets_touch_workout
  after insert or update or delete on public.workout_sets
  for each row execute function public.touch_parent_workout();

-- Fast "changed since" lookups per user.
create index if not exists workouts_user_updated_idx on public.workouts (user_id, updated_at);

-- Body weight with 2 decimals (was 1): a weight typed in pounds is stored as kg, and 1 decimal of kg
-- made e.g. 180 lb come back as 179.9 lb after a sync.
alter table public.body_measurements alter column weight_kg type numeric(6,2);
