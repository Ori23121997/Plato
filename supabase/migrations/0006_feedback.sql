-- In-app feedback (Settings → Send feedback): suggestions and small bugs. The email is for serious matters.
-- Read the messages in Supabase → Table Editor → feedback. Run this once in the SQL editor (safe to run again).

create table if not exists public.feedback (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind        text not null check (kind in ('idea', 'bug', 'other')),
  message     text not null check (char_length(message) between 1 and 2000),
  app_version text check (char_length(app_version) <= 40),
  os          text check (char_length(os) <= 40),
  created_at  timestamptz not null default now()
);
create index if not exists feedback_user_created_idx on public.feedback (user_id, created_at);

-- Users can send, but not read, edit or delete messages (only you, from the dashboard).
alter table public.feedback enable row level security;
drop policy if exists feedback_insert_own on public.feedback;
create policy feedback_insert_own on public.feedback
  for insert to authenticated with check (user_id = auth.uid());
grant insert on public.feedback to authenticated;

-- At most 20 messages per user per day, so one account can't flood the table.
create or replace function public.feedback_daily_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.feedback
      where user_id = new.user_id and created_at > now() - interval '1 day') >= 20 then
    raise exception 'feedback_limit';
  end if;
  return new;
end $$;

drop trigger if exists feedback_daily_limit on public.feedback;
create trigger feedback_daily_limit before insert on public.feedback
  for each row execute function public.feedback_daily_limit();
