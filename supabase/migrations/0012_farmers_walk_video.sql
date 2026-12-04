-- The form video for Farmer's Walk (added in 0007), which 0009 missed: the apostrophe in its name
-- hid it from the test that checks every exercise has a video. Checked: the video exists and allows
-- playing inside the app. Run it in the Supabase SQL editor; safe to run again. Also in seed.sql.
update public.exercises
set default_youtube_url = 'https://www.youtube.com/watch?v=E94UNm8fD-4'  -- 2:43 Colossus Fitness
where name_en = 'Farmer''s Walk' and not is_custom;
