-- Plato initial schema
-- Every user-owned table is protected by Row Level Security: a user can only touch their own rows.

create extension if not exists "pgcrypto";

-- ---------- enums ----------
create type gender_t as enum ('male', 'female', 'other', 'prefer_not');
create type level_t as enum ('beginner', 'intermediate', 'advanced', 'pro');
create type muscle_t as enum ('chest', 'back', 'legs', 'shoulders', 'arms', 'core', 'full_body', 'cardio');

-- ---------- profiles ----------
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null check (char_length(full_name) between 2 and 80),
  username    text not null unique check (username ~ '^[a-zA-Z0-9_.]{3,24}$'),
  birth_date  date not null check (birth_date > '1900-01-01' and birth_date < current_date),
  gender      gender_t,
  height_cm   numeric(5,1) check (height_cm between 50 and 260),
  level       level_t,
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Case-insensitive uniqueness for usernames
create unique index profiles_username_lower_idx on public.profiles (lower(username));

-- ---------- body measurements (weight / height history) ----------
create table public.body_measurements (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  weight_kg   numeric(5,1) check (weight_kg between 20 and 400),
  height_cm   numeric(5,1) check (height_cm between 50 and 260),
  measured_at timestamptz not null default now(),
  check (weight_kg is not null or height_cm is not null)
);
create index body_measurements_user_idx on public.body_measurements (user_id, measured_at desc);

-- ---------- exercises (global seed + user custom) ----------
create table public.exercises (
  id                  uuid primary key default gen_random_uuid(),
  name_he             text not null,
  name_en             text not null,
  muscle_group        muscle_t not null,
  equipment           text,
  default_youtube_url text,
  is_custom           boolean not null default false,
  owner_id            uuid references auth.users (id) on delete cascade,
  created_at          timestamptz not null default now(),
  check ((is_custom and owner_id is not null) or (not is_custom and owner_id is null))
);
create index exercises_owner_idx on public.exercises (owner_id);

-- ---------- programs (training templates, e.g. "Push A") ----------
create table public.programs (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  nickname    text not null check (char_length(nickname) between 1 and 40),
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index programs_user_idx on public.programs (user_id);

create table public.program_exercises (
  id            uuid primary key default gen_random_uuid(),
  program_id    uuid not null references public.programs (id) on delete cascade,
  exercise_id   uuid not null references public.exercises (id) on delete cascade, -- was restrict; see 0011
  order_index   int  not null default 0,
  sets          int  not null default 3 check (sets between 1 and 20),
  reps_min      int  not null default 8 check (reps_min between 1 and 100),
  reps_max      int  not null default 12 check (reps_max between 1 and 100),
  weight_kg     numeric(6,2) check (weight_kg >= 0),
  rest_seconds  int  not null default 90 check (rest_seconds between 0 and 1800),
  timer_enabled boolean not null default true,
  youtube_url   text,
  notes         text,
  check (reps_max >= reps_min)
);
create index program_exercises_program_idx on public.program_exercises (program_id, order_index);

-- Optional per-set overrides (per-set weight / reps / note)
create table public.program_sets (
  id                  uuid primary key default gen_random_uuid(),
  program_exercise_id uuid not null references public.program_exercises (id) on delete cascade,
  set_index           int not null check (set_index >= 0),
  reps_min            int check (reps_min between 1 and 100),
  reps_max            int check (reps_max between 1 and 100),
  weight_kg           numeric(6,2) check (weight_kg >= 0),
  note                text,
  unique (program_exercise_id, set_index)
);

-- ---------- workouts (history) ----------
create table public.workouts (
  id                    uuid primary key,              -- generated on device (offline-first, idempotent sync)
  user_id               uuid not null references auth.users (id) on delete cascade,
  program_id            uuid references public.programs (id) on delete set null,
  program_name_snapshot text not null,
  started_at            timestamptz not null,
  finished_at           timestamptz not null,
  duration_sec          int not null check (duration_sec >= 0),
  note                  text,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);
create index workouts_user_idx on public.workouts (user_id, started_at desc);

create table public.workout_sets (
  id                     uuid primary key,             -- generated on device
  workout_id             uuid not null references public.workouts (id) on delete cascade,
  exercise_id            uuid references public.exercises (id) on delete set null,
  exercise_name_snapshot text not null,
  exercise_order         int not null default 0,
  set_index              int not null check (set_index >= 0),
  reps                   int check (reps between 0 and 1000),
  weight_kg              numeric(6,2) check (weight_kg >= 0),
  completed              boolean not null default false,
  note                   text
);
create index workout_sets_workout_idx on public.workout_sets (workout_id);
create index workout_sets_exercise_idx on public.workout_sets (exercise_id);

-- ---------- updated_at trigger ----------
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger profiles_touch  before update on public.profiles  for each row execute function public.touch_updated_at();
create trigger programs_touch  before update on public.programs  for each row execute function public.touch_updated_at();
create trigger workouts_touch  before update on public.workouts  for each row execute function public.touch_updated_at();

-- ---------- username availability (callable before sign-up, without exposing profiles) ----------
create or replace function public.username_available(p_username text) returns boolean
language sql security definer set search_path = public stable as $$
  select not exists (select 1 from public.profiles where lower(username) = lower(p_username));
$$;
grant execute on function public.username_available(text) to anon, authenticated;

-- ---------- create profile from sign-up metadata ----------
-- Email sign-up sends full_name / username / birth_date (+ optional fields) as user metadata.
-- Google/Apple sign-ups don't have them, so no profile is created and the app shows "complete profile".
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  m jsonb := new.raw_user_meta_data;
begin
  if m ? 'username' and m ? 'birth_date' and m ? 'full_name' then
    begin
      insert into public.profiles (id, full_name, username, birth_date, gender, height_cm, level)
      values (
        new.id,
        m->>'full_name',
        m->>'username',
        (m->>'birth_date')::date,
        nullif(m->>'gender', '')::gender_t,
        nullif(m->>'height_cm', '')::numeric,
        nullif(m->>'level', '')::level_t
      );
      if nullif(m->>'weight_kg', '') is not null or nullif(m->>'height_cm', '') is not null then
        insert into public.body_measurements (user_id, weight_kg, height_cm)
        values (new.id, nullif(m->>'weight_kg', '')::numeric, nullif(m->>'height_cm', '')::numeric);
      end if;
    exception when others then
      -- never block sign-up; the app will route to "complete profile" instead
      raise warning 'handle_new_user failed: %', sqlerrm;
    end;
  end if;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

-- ---------- delete my account (App Store requirement) ----------
-- Deleting the auth user cascades to every table above.
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  -- (the app removes the user's avatar files through the Storage API before calling this)
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- ---------- Row Level Security ----------
alter table public.profiles          enable row level security;
alter table public.body_measurements enable row level security;
alter table public.exercises         enable row level security;
alter table public.programs          enable row level security;
alter table public.program_exercises enable row level security;
alter table public.program_sets      enable row level security;
alter table public.workouts          enable row level security;
alter table public.workout_sets      enable row level security;

-- profiles: own row only
create policy profiles_own on public.profiles
  for all using (id = auth.uid()) with check (id = auth.uid());

-- body measurements: own rows
create policy measurements_own on public.body_measurements
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- exercises: everyone signed in reads the global list + their own custom ones; writes only custom own
create policy exercises_read on public.exercises
  for select using (owner_id is null or owner_id = auth.uid());
create policy exercises_insert on public.exercises
  for insert with check (is_custom and owner_id = auth.uid());
create policy exercises_update on public.exercises
  for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy exercises_delete on public.exercises
  for delete using (owner_id = auth.uid());

-- programs: own rows
create policy programs_own on public.programs
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- program_exercises: via parent program
create policy program_exercises_own on public.program_exercises
  for all using (exists (select 1 from public.programs p where p.id = program_id and p.user_id = auth.uid()))
  with check (exists (select 1 from public.programs p where p.id = program_id and p.user_id = auth.uid()));

-- program_sets: via program_exercise -> program
create policy program_sets_own on public.program_sets
  for all using (exists (
    select 1 from public.program_exercises pe join public.programs p on p.id = pe.program_id
    where pe.id = program_exercise_id and p.user_id = auth.uid()))
  with check (exists (
    select 1 from public.program_exercises pe join public.programs p on p.id = pe.program_id
    where pe.id = program_exercise_id and p.user_id = auth.uid()));

-- workouts: own rows
create policy workouts_own on public.workouts
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- workout_sets: via parent workout
create policy workout_sets_own on public.workout_sets
  for all using (exists (select 1 from public.workouts w where w.id = workout_id and w.user_id = auth.uid()))
  with check (exists (select 1 from public.workouts w where w.id = workout_id and w.user_id = auth.uid()));

-- ---------- avatars storage bucket ----------
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- files live at avatars/<user_id>/<file>; users write only inside their own folder
create policy avatars_read on storage.objects
  for select using (bucket_id = 'avatars');
create policy avatars_write on storage.objects
  for insert with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy avatars_update on storage.objects
  for update using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy avatars_delete on storage.objects
  for delete using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
