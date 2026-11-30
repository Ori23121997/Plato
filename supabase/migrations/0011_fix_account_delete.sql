-- Deleting an account failed ("Database error deleting user") when the user had a custom exercise
-- in one of their programs: program_exercises.exercise_id was ON DELETE RESTRICT, and deleting the
-- user deletes their custom exercises (exercises.owner_id cascades), which RESTRICT refuses even
-- though the program rows are being deleted in the same statement.
-- The app never deletes a custom exercise on its own, only together with its owner, so cascade.
do $$
declare c text;
begin
  select con.conname into c
  from pg_constraint con
  join pg_attribute att on att.attrelid = con.conrelid and att.attnum = any (con.conkey)
  where con.conrelid = 'public.program_exercises'::regclass
    and con.contype = 'f'
    and att.attname = 'exercise_id';
  if c is not null then
    execute format('alter table public.program_exercises drop constraint %I', c);
  end if;
end $$;

alter table public.program_exercises
  add constraint program_exercises_exercise_id_fkey
  foreign key (exercise_id) references public.exercises (id) on delete cascade;
