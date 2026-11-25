-- 1) One row of app-wide settings that the app reads at launch, signed in or not.
-- To force everyone onto a new version (e.g. after a breaking database change):
--   update public.app_config set min_ios_version = '1.2.0', store_url = 'https://apps.apple.com/app/id<APP_ID>' where id = 1;
-- Run this once in the Supabase SQL editor (safe to run again).

create table if not exists public.app_config (
  id              int primary key default 1 check (id = 1),
  min_ios_version text,          -- older builds show "please update" and stop; null = never block
  store_url       text,          -- where the update button goes (the App Store page, once it exists)
  updated_at      timestamptz not null default now()
);
insert into public.app_config (id) values (1) on conflict (id) do nothing;

alter table public.app_config enable row level security;
drop policy if exists app_config_read on public.app_config;
create policy app_config_read on public.app_config for select using (true);
-- no insert/update/delete policies: only you, from the dashboard, can change it
grant select on public.app_config to anon, authenticated;

-- Profile photos: the bucket is public, so a photo opens by its link without any policy. The old read
-- policy also let anyone with the app's public key LIST every photo (and so every user id). Now a user
-- can list only their own folder (needed to replace or delete their photo).
drop policy if exists avatars_read on storage.objects;
create policy avatars_read on storage.objects
  for select using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
