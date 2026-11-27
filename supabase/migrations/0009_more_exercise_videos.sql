-- 2-4 minute YouTube form guides for the exercises added in 0007 (cardio ones have none: the app
-- shows no guide for cardio). Each link was checked: the video exists and allows playing inside the app.
-- Run it in the Supabase SQL editor; safe to run again. Also in seed.sql for a fresh database.
update public.exercises e
set default_youtube_url = v.url
from (values
  ('Incline Dumbbell Fly',            'https://www.youtube.com/watch?v=8nrLh4GpS7w'),  -- 1:55 ScottHermanFitness
  ('Smith Machine Bench Press',       'https://www.youtube.com/watch?v=z_r6hDOYtO0'),  -- 1:54 ScottHermanFitness
  ('Smith Machine Incline Press',     'https://www.youtube.com/watch?v=yFQshytandQ'),  -- 1:47 James Harrison
  ('Decline Dumbbell Press',          'https://www.youtube.com/watch?v=k9CzXmJcJNw'),  -- 2:02 Hammer Fitness
  ('Incline Machine Chest Press',     'https://www.youtube.com/watch?v=ig0NyNlSce4'),  -- 1:45 ScottHermanFitness
  ('Low to High Cable Fly',           'https://www.youtube.com/watch?v=eQ_NBB6OBH4'),  -- 3:08 ScottHermanFitness
  ('Incline Push Up',                 'https://www.youtube.com/watch?v=Z0bRiVhnO8Q'),  -- 1:40 LIVESTRONG
  ('Sumo Deadlift',                   'https://www.youtube.com/watch?v=t3Ig1Y5COFU'),  -- 1:59 Starting Strength
  ('Rack Pull',                       'https://www.youtube.com/watch?v=cxVrqTqD_J4'),  -- 3:02 Starting Strength
  ('Close Grip Lat Pulldown',         'https://www.youtube.com/watch?v=Gspnzli9v2Y'),  -- 1:59 Colossus Fitness
  ('Seated Machine Row',              'https://www.youtube.com/watch?v=rXNYQkABdtU'),  -- 2:57 Fitness 19
  ('Chest Supported Dumbbell Row',    'https://www.youtube.com/watch?v=_b6ch2nIchk'),  -- 4:04 Fit Father Project - Fitness For Busy Fathers
  ('Pendlay Row',                     'https://www.youtube.com/watch?v=h4nkoayPFWw'),  -- 3:54 Buff Dudes
  ('Inverted Row',                    'https://www.youtube.com/watch?v=ytFnYaoIkSg'),  -- 3:00 Colossus Fitness
  ('Assisted Pull Up',                'https://www.youtube.com/watch?v=gx0RWT7WbmA'),  -- 2:54 Colossus Fitness
  ('Single Arm Cable Row',            'https://www.youtube.com/watch?v=CrylzZHfO1c'),  -- 2:15 KAGED
  ('Good Morning',                    'https://www.youtube.com/watch?v=5Xj6XUa77qc'),  -- 1:50 ScottHermanFitness
  ('Smith Machine Squat',             'https://www.youtube.com/watch?v=AHnX-aimA4E'),  -- 2:16 ScottHermanFitness
  ('Sumo Squat',                      'https://www.youtube.com/watch?v=pcY33kEoKZ4'),  -- 3:07 Vivian Ngo
  ('Walking Lunges',                  'https://www.youtube.com/watch?v=kRzcRkKy1ns'),  -- 3:46 Kelly Matthews
  ('Reverse Lunge',                   'https://www.youtube.com/watch?v=C_P3Q-PssvY'),  -- 3:18 Well+Good
  ('Step Up',                         'https://www.youtube.com/watch?v=aKj-6hgiViA'),  -- 3:41 Colossus Fitness
  ('Dumbbell Romanian Deadlift',      'https://www.youtube.com/watch?v=FQKfr1YDhEk'),  -- 1:59 ScottHermanFitness
  ('Hip Abduction Machine',           'https://www.youtube.com/watch?v=OjI5OpV6IWA'),  -- 3:54 Colossus Fitness
  ('Hip Adduction Machine',           'https://www.youtube.com/watch?v=MLBm7i341Rw'),  -- 2:44 Colossus Fitness
  ('Glute Bridge',                    'https://www.youtube.com/watch?v=wPM8icPu6H8'),  -- 2:09 Well+Good
  ('Cable Glute Kickback',            'https://www.youtube.com/watch?v=5jJNfIlKTmg'),  -- 3:12 Colossus Fitness
  ('Leg Press Calf Raise',            'https://www.youtube.com/watch?v=PYZY00hI43w'),  -- 1:51 Colossus Fitness
  ('Standing Leg Curl',               'https://www.youtube.com/watch?v=Z053-kKjesQ'),  -- 2:15 ScottHermanFitness
  ('Bodyweight Squat',                'https://www.youtube.com/watch?v=gsNoPYwWXeM'),  -- 3:42 Calisthenicmovement
  ('Machine Shoulder Press',          'https://www.youtube.com/watch?v=3R14MnZbcpw'),  -- 2:26 Colossus Fitness
  ('Smith Machine Shoulder Press',    'https://www.youtube.com/watch?v=kYZ0aUEzgEQ'),  -- 3:40 Travis Tarrant
  ('Reverse Pec Deck',                'https://www.youtube.com/watch?v=dC7jhEk-29A'),  -- 3:37 Colossus Fitness
  ('Machine Lateral Raise',           'https://www.youtube.com/watch?v=NNAs8jx_zJI'),  -- 2:35 Colossus Fitness
  ('Push Press',                      'https://www.youtube.com/watch?v=gFmV302JErc'),  -- 1:58 Peak Strength
  ('Landmine Press',                  'https://www.youtube.com/watch?v=3gYz0bLG-wY'),  -- 1:44 Simone Sports Performance
  ('Barbell Shrug',                   'https://www.youtube.com/watch?v=NAqCVe2mwzM'),  -- 2:11 Howcast
  ('Cable Front Raise',               'https://www.youtube.com/watch?v=fqUgPii8Nm8'),  -- 2:41 Labrada Nutrition
  ('Incline Dumbbell Curl',           'https://www.youtube.com/watch?v=HhHHBj3qTJ4'),  -- 2:00 Max Euceda
  ('Concentration Curl',              'https://www.youtube.com/watch?v=dgvKbfP6lTU'),  -- 1:46 LIVESTRONG
  ('EZ Bar Curl',                     'https://www.youtube.com/watch?v=6LrOTcr595A'),  -- 1:43 KAGED
  ('Reverse Curl',                    'https://www.youtube.com/watch?v=nRgxYX2Ve9w'),  -- 1:49 Howcast
  ('Cable Hammer Curl',               'https://www.youtube.com/watch?v=iX6cWhFqqOY'),  -- 2:12 Evogen Nutrition
  ('Rope Triceps Pushdown',           'https://www.youtube.com/watch?v=kiuVA0gs3EI'),  -- 1:34 LIVESTRONG
  ('Cable Overhead Triceps Extension','https://www.youtube.com/watch?v=GzmlxvSFE7A'),  -- 3:43 Colossus Fitness
  ('Triceps Kickback',                'https://www.youtube.com/watch?v=6SS6K3lAwZ8'),  -- 1:30 ScottHermanFitness
  ('Bench Dips',                      'https://www.youtube.com/watch?v=c3ZGl4pAwZ4'),  -- 1:38 ScottHermanFitness
  ('Wrist Curl',                      'https://www.youtube.com/watch?v=NoO4ol8Zw2I'),  -- 2:36 Jim Stoppani, PhD
  ('Side Plank',                      'https://www.youtube.com/watch?v=XeN4pEZZJNI'),  -- 3:06 Well+Good
  ('Lying Leg Raise',                 'https://www.youtube.com/watch?v=3oIpxsn6FxQ'),  -- 2:15 Mobility Doc
  ('Bicycle Crunch',                  'https://www.youtube.com/watch?v=wpRI3xBhJmo'),  -- 1:41 Well+Good
  ('Decline Sit Up',                  'https://www.youtube.com/watch?v=QhGU5cmNZds'),  -- 1:36 ScottHermanFitness
  ('Mountain Climber',                'https://www.youtube.com/watch?v=ixxk9Qfn61o'),  -- 2:11 Buff Dudes
  ('Dead Bug',                        'https://www.youtube.com/watch?v=lqnuY3wiBzA'),  -- 3:11 Colossus Fitness
  ('Pallof Press',                    'https://www.youtube.com/watch?v=otxypVv_0Es'),  -- 1:57 Dr. Carl Baird
  ('Hollow Hold',                     'https://www.youtube.com/watch?v=hf00_b2sRdc'),  -- 3:10 Men's Health
  ('Thruster',                        'https://www.youtube.com/watch?v=SnHdBY_sK6M'),  -- 1:53 Howcast
  ('Box Jump',                        'https://www.youtube.com/watch?v=hxldG9FX4j4'),  -- 2:43 ScottHermanFitness
  ('Battle Ropes',                    'https://www.youtube.com/watch?v=w-pmdlakDOE'),  -- 2:12 Colossus Fitness
  ('Power Clean',                     'https://www.youtube.com/watch?v=ORGBFvyUwGs')   -- 2:28 Peak Strength
) as v(name_en, url)
where e.name_en = v.name_en and not e.is_custom;
