-- Usage numbers, counts only (no names or emails). Paste into the Supabase SQL editor and run.
-- Nothing here is stored or sent anywhere, so it needs no change to the privacy policy.

-- Totals
select
  (select count(*) from auth.users)                                              as accounts,
  (select count(*) from auth.users where created_at > now() - interval '7 days') as new_accounts_7d,
  (select count(*) from public.workouts)                                         as workouts,
  (select count(distinct user_id) from public.workouts
     where started_at > now() - interval '7 days')                               as active_users_7d,
  (select count(distinct user_id) from public.workouts
     where started_at > now() - interval '30 days')                              as active_users_30d;

-- Per week, last 12 weeks: new accounts, finished workouts and how many people trained
with weeks as (
  select generate_series(date_trunc('week', now()) - interval '11 weeks', date_trunc('week', now()), interval '1 week') as week
)
select
  to_char(w.week, 'YYYY-MM-DD') as week_of,
  (select count(*) from auth.users u where date_trunc('week', u.created_at) = w.week)            as new_accounts,
  (select count(*) from public.workouts x where date_trunc('week', x.started_at) = w.week)       as workouts,
  (select count(distinct user_id) from public.workouts x where date_trunc('week', x.started_at) = w.week) as people_training
from weeks w
order by w.week;

-- How many people came back: accounts with 1, 2–4, 5–19 and 20+ workouts
select bucket, count(*) as accounts
from (
  select case when n = 0 then '0' when n = 1 then '1' when n < 5 then '2-4' when n < 20 then '5-19' else '20+' end as bucket
  from (select u.id, count(w.id) as n from auth.users u left join public.workouts w on w.user_id = u.id group by u.id) t
) b
group by bucket
order by min(case bucket when '0' then 0 when '1' then 1 when '2-4' then 2 when '5-19' then 3 else 4 end);
