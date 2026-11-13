-- Main training goal, chosen in Settings.
create type goal_t as enum ('muscle', 'cut', 'strength');
alter table public.profiles add column goal goal_t;
