-- Plato: global exercise list (~60 popular gym exercises)
-- default_youtube_url: a curated 2-4 minute form guide on YouTube for each exercise.

insert into public.exercises (name_he, name_en, muscle_group, equipment, default_youtube_url)
select name_he, name_en, muscle::muscle_t, equipment, youtube_url
from (values
  -- chest
  ('לחיצת חזה במוט',              'Barbell Bench Press',          'chest',     'מוט', 'https://www.youtube.com/watch?v=gRVjAtPip0Y'),
  ('לחיצת חזה בשיפוע חיובי במוט',  'Incline Barbell Bench Press',  'chest',     'מוט', 'https://www.youtube.com/watch?v=DbFgADa2PL8'),
  ('לחיצת חזה במשקולות',          'Dumbbell Bench Press',         'chest',     'משקולות', 'https://www.youtube.com/watch?v=VmB1G1K7v94'),
  ('לחיצת חזה בשיפוע במשקולות',    'Incline Dumbbell Press',       'chest',     'משקולות', 'https://www.youtube.com/watch?v=8iPEnn-ltC8'),
  ('לחיצת חזה בשיפוע שלילי',       'Decline Bench Press',          'chest',     'מוט', 'https://www.youtube.com/watch?v=LfyQBUKR8SE'),
  ('פרפר במשקולות',               'Dumbbell Fly',                 'chest',     'משקולות', 'https://www.youtube.com/watch?v=eozdVDA78K0'),
  ('פרפר במכונה',                 'Pec Deck Machine',             'chest',     'מכונה', 'https://www.youtube.com/watch?v=H4mVGHaK2f4'),
  ('קרוס אובר בכבלים',            'Cable Crossover',              'chest',     'כבלים', 'https://www.youtube.com/watch?v=8Um35Es-ROE'),
  ('שכיבות סמיכה',                'Push Up',                      'chest',     'משקל גוף', 'https://www.youtube.com/watch?v=IODxDxX7oi4'),
  ('מקבילים (חזה)',               'Chest Dips',                   'chest',     'משקל גוף', 'https://www.youtube.com/watch?v=T1L4smOP0L8'),
  ('לחיצת חזה במכונה',            'Machine Chest Press',          'chest',     'מכונה', 'https://www.youtube.com/watch?v=xUm0BiZCWlQ'),

  -- back
  ('דדליפט',                      'Deadlift',                     'back',      'מוט', 'https://www.youtube.com/watch?v=-4qRntuXBSc'),
  ('מתח',                         'Pull Up',                      'back',      'משקל גוף', 'https://www.youtube.com/watch?v=XB_7En-zf_M'),
  ('מתח אחיזה הפוכה',              'Chin Up',                      'back',      'משקל גוף', 'https://www.youtube.com/watch?v=qV7vOUcUfD4'),
  ('פולי עליון',                  'Lat Pulldown',                 'back',      'כבלים', 'https://www.youtube.com/watch?v=j9jtjL8FhPI'),
  ('חתירה במוט',                  'Barbell Row',                  'back',      'מוט', 'https://www.youtube.com/watch?v=9efgcAjQe7E'),
  ('חתירה במשקולת יד אחת',         'One Arm Dumbbell Row',         'back',      'משקולות', 'https://www.youtube.com/watch?v=pYcpY20QaE8'),
  ('חתירה בכבל בישיבה',            'Seated Cable Row',             'back',      'כבלים', 'https://www.youtube.com/watch?v=GZbfZ033f74'),
  ('חתירת T-בר',                  'T-Bar Row',                    'back',      'מוט', 'https://www.youtube.com/watch?v=j3Igk5nyZE4'),
  ('פולאובר בכבל',                'Straight Arm Pulldown',        'back',      'כבלים', 'https://www.youtube.com/watch?v=32auHIqgEoM'),
  ('היפר אקסטנשן',                'Back Extension',               'back',      'מכונה', 'https://www.youtube.com/watch?v=vx0jZBEmZcE'),
  ('פייס פול',                    'Face Pull',                    'back',      'כבלים', 'https://www.youtube.com/watch?v=rep-qVOkqgk'),

  -- legs
  ('סקוואט במוט',                 'Barbell Back Squat',           'legs',      'מוט', 'https://www.youtube.com/watch?v=Dy28eq2PjcM'),
  ('סקוואט קדמי',                 'Front Squat',                  'legs',      'מוט', 'https://www.youtube.com/watch?v=wyDbagKS7Rg'),
  ('לחיצת רגליים',                'Leg Press',                    'legs',      'מכונה', 'https://www.youtube.com/watch?v=K5n2vg3oZa4'),
  ('דדליפט רומני',                'Romanian Deadlift',            'legs',      'מוט', 'https://www.youtube.com/watch?v=3VXmecChYYM'),
  ('מכרעים במשקולות',             'Dumbbell Lunges',              'legs',      'משקולות', 'https://www.youtube.com/watch?v=_DLIS8SySzs'),
  ('סקוואט בולגרי',               'Bulgarian Split Squat',        'legs',      'משקולות', 'https://www.youtube.com/watch?v=2C-uNgKwPLE'),
  ('פשיטת ברכיים',                'Leg Extension',                'legs',      'מכונה', 'https://www.youtube.com/watch?v=YyvSfVjQeL0'),
  ('כפיפת ברכיים בשכיבה',          'Lying Leg Curl',               'legs',      'מכונה', 'https://www.youtube.com/watch?v=vl5nUdE9mWM'),
  ('כפיפת ברכיים בישיבה',          'Seated Leg Curl',              'legs',      'מכונה', 'https://www.youtube.com/watch?v=ELOCsoDSmrg'),
  ('האק סקוואט',                  'Hack Squat',                   'legs',      'מכונה', 'https://www.youtube.com/watch?v=fE5BWPy7uRc'),
  ('גובלט סקוואט',                'Goblet Squat',                 'legs',      'משקולות', 'https://www.youtube.com/watch?v=MeIiIdhvXT4'),
  ('היפ ת''ראסט',                 'Barbell Hip Thrust',           'legs',      'מוט', 'https://www.youtube.com/watch?v=4hYRM_60BD4'),
  ('תאומים בעמידה',               'Standing Calf Raise',          'legs',      'מכונה', 'https://www.youtube.com/watch?v=SVtg-1loH4c'),
  ('תאומים בישיבה',               'Seated Calf Raise',            'legs',      'מכונה', 'https://www.youtube.com/watch?v=6O5hh1rBtx8'),

  -- shoulders
  ('לחיצת כתפיים במוט',           'Overhead Press',               'shoulders', 'מוט', 'https://www.youtube.com/watch?v=2yjwXTZQDDI'),
  ('לחיצת כתפיים במשקולות',        'Seated Dumbbell Shoulder Press','shoulders','משקולות', 'https://www.youtube.com/watch?v=rO_iEImwHyo'),
  ('ארנולד פרס',                  'Arnold Press',                 'shoulders', 'משקולות', 'https://www.youtube.com/watch?v=3ml7BH7mNwQ'),
  ('הרחקת כתפיים לצדדים',          'Dumbbell Lateral Raise',       'shoulders', 'משקולות', 'https://www.youtube.com/watch?v=PzsMitRdI_8'),
  ('הרחקה לצדדים בכבל',           'Cable Lateral Raise',          'shoulders', 'כבלים', 'https://www.youtube.com/watch?v=qitQHqNZbeM'),
  ('הרמה קדמית',                  'Front Raise',                  'shoulders', 'משקולות', 'https://www.youtube.com/watch?v=CH9JzDStL3U'),
  ('פרפר הפוך',                   'Reverse Fly',                  'shoulders', 'משקולות', 'https://www.youtube.com/watch?v=d1QEddtoOq0'),
  ('חתירה אנכית',                 'Upright Row',                  'shoulders', 'מוט', 'https://www.youtube.com/watch?v=amCU-ziHITM'),
  ('שראגס',                       'Dumbbell Shrug',               'shoulders', 'משקולות', 'https://www.youtube.com/watch?v=8L6zjxBwVzM'),

  -- arms
  ('כפיפת מרפקים במוט',           'Barbell Curl',                 'arms',      'מוט', 'https://www.youtube.com/watch?v=kwG2ipFRgfo'),
  ('כפיפת מרפקים במשקולות',        'Dumbbell Curl',                'arms',      'משקולות', 'https://www.youtube.com/watch?v=XE_pHwbst04'),
  ('פטישים',                      'Hammer Curl',                  'arms',      'משקולות', 'https://www.youtube.com/watch?v=zC3nLlEvin4'),
  ('כפיפת מרפקים בספסל סקוט',      'Preacher Curl',                'arms',      'מוט', 'https://www.youtube.com/watch?v=fIWP-FRFNU0'),
  ('כפיפת מרפקים בכבל',           'Cable Curl',                   'arms',      'כבלים', 'https://www.youtube.com/watch?v=NFzTWp2qpiE'),
  ('פשיטת מרפקים בכבל',           'Triceps Pushdown',             'arms',      'כבלים', 'https://www.youtube.com/watch?v=-zLyUAo1gMw'),
  ('פשיטת מרפקים מעל הראש',        'Overhead Triceps Extension',   'arms',      'משקולות', 'https://www.youtube.com/watch?v=fYqswDVbJDg'),
  ('סקל קראשר',                   'Skull Crusher',                'arms',      'מוט', 'https://www.youtube.com/watch?v=d_KZxkY_0cM'),
  ('לחיצת חזה צרה',               'Close Grip Bench Press',       'arms',      'מוט', 'https://www.youtube.com/watch?v=vEUyEOVn3yM'),
  ('מקבילים (יד אחורית)',          'Triceps Dips',                 'arms',      'משקל גוף', 'https://www.youtube.com/watch?v=T1L4smOP0L8'),

  -- core
  ('פלאנק',                       'Plank',                        'core',      'משקל גוף', 'https://www.youtube.com/watch?v=kL_NJAkCQBg'),
  ('כפיפות בטן',                  'Crunch',                       'core',      'משקל גוף', 'https://www.youtube.com/watch?v=NGRKFMKhF8s'),
  ('הרמות רגליים בתלייה',          'Hanging Leg Raise',            'core',      'משקל גוף', 'https://www.youtube.com/watch?v=hdng3Nm1x_E'),
  ('כפיפות בטן בכבל',             'Cable Crunch',                 'core',      'כבלים', 'https://www.youtube.com/watch?v=HD7fH653SUw'),
  ('טוויסט רוסי',                 'Russian Twist',                'core',      'משקל גוף', 'https://www.youtube.com/watch?v=fCHFQTBqm-U'),
  ('גלגלת בטן',                   'Ab Wheel Rollout',             'core',      'גלגלת', 'https://www.youtube.com/watch?v=rqiTPdK1c_I'),

  -- full body / cardio
  ('קטלבל סווינג',                'Kettlebell Swing',             'full_body', 'קטלבל', 'https://www.youtube.com/watch?v=sSESeQAir2M'),
  ('ברפי',                        'Burpee',                       'full_body', 'משקל גוף', 'https://www.youtube.com/watch?v=qLBImHhCXSw'),
  ('ריצה על הליכון',              'Treadmill Running',            'cardio',    'הליכון', 'https://www.youtube.com/watch?v=Lhrae87EpWM'),
  ('חתירה במכונה',                'Rowing Machine',               'cardio',    'מכונה', 'https://www.youtube.com/watch?v=QPvYrfyGHi8')
) as t(name_he, name_en, muscle, equipment, youtube_url);

-- Added later (same list as migrations/0007_more_exercises.sql; skipped if already there)
insert into public.exercises (name_he, name_en, muscle_group, equipment)
select t.name_he, t.name_en, t.muscle::muscle_t, t.equipment
from (values
  -- chest
  ('פרפר בשיפוע במשקולות',            'Incline Dumbbell Fly',             'chest',     'משקולות'),
  ('לחיצת חזה בסמית',                 'Smith Machine Bench Press',        'chest',     'מכונת סמית'),
  ('לחיצת חזה בשיפוע בסמית',           'Smith Machine Incline Press',      'chest',     'מכונת סמית'),
  ('לחיצת חזה בשיפוע שלילי במשקולות',  'Decline Dumbbell Press',           'chest',     'משקולות'),
  ('לחיצת חזה בשיפוע במכונה',          'Incline Machine Chest Press',      'chest',     'מכונה'),
  ('קרוס אובר מלמטה למעלה',            'Low to High Cable Fly',            'chest',     'כבלים'),
  ('שכיבות סמיכה בשיפוע',              'Incline Push Up',                  'chest',     'משקל גוף'),

  -- back
  ('דדליפט סומו',                     'Sumo Deadlift',                    'back',      'מוט'),
  ('ראק פול',                         'Rack Pull',                        'back',      'מוט'),
  ('פולי עליון אחיזה צרה',             'Close Grip Lat Pulldown',          'back',      'כבלים'),
  ('חתירה בישיבה במכונה',              'Seated Machine Row',               'back',      'מכונה'),
  ('חתירה בשכיבה על ספסל משופע',        'Chest Supported Dumbbell Row',     'back',      'משקולות'),
  ('חתירת פנדליי',                    'Pendlay Row',                      'back',      'מוט'),
  ('חתירה הפוכה',                     'Inverted Row',                     'back',      'משקל גוף'),
  ('מתח בעזרת מכונה',                 'Assisted Pull Up',                 'back',      'מכונה'),
  ('חתירה בכבל ביד אחת',               'Single Arm Cable Row',             'back',      'כבלים'),
  ('גוד מורנינג',                     'Good Morning',                     'back',      'מוט'),

  -- legs
  ('סקוואט בסמית',                    'Smith Machine Squat',              'legs',      'מכונת סמית'),
  ('סקוואט סומו',                     'Sumo Squat',                       'legs',      'משקולות'),
  ('מכרעים בהליכה',                   'Walking Lunges',                   'legs',      'משקולות'),
  ('מכרעים לאחור',                    'Reverse Lunge',                    'legs',      'משקולות'),
  ('עליות על ספסל',                   'Step Up',                          'legs',      'משקולות'),
  ('דדליפט רומני במשקולות',            'Dumbbell Romanian Deadlift',       'legs',      'משקולות'),
  ('הרחקת ירכיים במכונה',              'Hip Abduction Machine',            'legs',      'מכונה'),
  ('קירוב ירכיים במכונה',              'Hip Adduction Machine',            'legs',      'מכונה'),
  ('גשר עכוז',                        'Glute Bridge',                     'legs',      'משקל גוף'),
  ('בעיטה לאחור בכבל',                'Cable Glute Kickback',             'legs',      'כבלים'),
  ('תאומים במכונת לחיצת רגליים',       'Leg Press Calf Raise',             'legs',      'מכונה'),
  ('כפיפת ברכיים בעמידה',              'Standing Leg Curl',                'legs',      'מכונה'),
  ('סקוואט במשקל גוף',                'Bodyweight Squat',                 'legs',      'משקל גוף'),

  -- shoulders
  ('לחיצת כתפיים במכונה',              'Machine Shoulder Press',           'shoulders', 'מכונה'),
  ('לחיצת כתפיים בסמית',               'Smith Machine Shoulder Press',     'shoulders', 'מכונת סמית'),
  ('פרפר הפוך במכונה',                 'Reverse Pec Deck',                 'shoulders', 'מכונה'),
  ('הרחקה לצדדים במכונה',              'Machine Lateral Raise',            'shoulders', 'מכונה'),
  ('פוש פרס',                         'Push Press',                       'shoulders', 'מוט'),
  ('לחיצת לנדמיין',                   'Landmine Press',                   'shoulders', 'מוט'),
  ('שראגס במוט',                      'Barbell Shrug',                    'shoulders', 'מוט'),
  ('הרמה קדמית בכבל',                 'Cable Front Raise',                'shoulders', 'כבלים'),

  -- arms
  ('כפיפת מרפקים בשיפוע',              'Incline Dumbbell Curl',            'arms',      'משקולות'),
  ('כפיפת ריכוז',                     'Concentration Curl',               'arms',      'משקולות'),
  ('כפיפת מרפקים במוט EZ',             'EZ Bar Curl',                      'arms',      'מוט EZ'),
  ('כפיפת מרפקים באחיזה הפוכה',        'Reverse Curl',                     'arms',      'מוט'),
  ('פטישים בכבל',                     'Cable Hammer Curl',                'arms',      'כבלים'),
  ('פשיטת מרפקים בחבל',               'Rope Triceps Pushdown',            'arms',      'כבלים'),
  ('פשיטת מרפקים מעל הראש בכבל',       'Cable Overhead Triceps Extension', 'arms',      'כבלים'),
  ('קיקבק יד אחורית',                 'Triceps Kickback',                 'arms',      'משקולות'),
  ('מקבילים על ספסל',                 'Bench Dips',                       'arms',      'משקל גוף'),
  ('כפיפת שורש כף היד',                'Wrist Curl',                       'arms',      'משקולות'),

  -- core
  ('פלאנק צידי',                      'Side Plank',                       'core',      'משקל גוף'),
  ('הרמות רגליים בשכיבה',              'Lying Leg Raise',                  'core',      'משקל גוף'),
  ('כפיפות בטן אופניים',               'Bicycle Crunch',                   'core',      'משקל גוף'),
  ('בטן בספסל משופע',                 'Decline Sit Up',                   'core',      'ספסל'),
  ('מטפסי הרים',                      'Mountain Climber',                 'core',      'משקל גוף'),
  ('דד באג',                          'Dead Bug',                         'core',      'משקל גוף'),
  ('פאלוף פרס',                       'Pallof Press',                     'core',      'כבלים'),
  ('החזקת סירה',                      'Hollow Hold',                      'core',      'משקל גוף'),

  -- full body
  ('הליכת חקלאי',                     'Farmer''s Walk',                   'full_body', 'משקולות'),
  ('ת''ראסטר',                        'Thruster',                         'full_body', 'משקולות'),
  ('קפיצות על קופסה',                 'Box Jump',                         'full_body', 'משקל גוף'),
  ('חבלי קרב',                        'Battle Ropes',                     'full_body', 'חבלים'),
  ('קלין במוט',                       'Power Clean',                      'full_body', 'מוט'),

  -- cardio
  ('אופני כושר',                      'Stationary Bike',                  'cardio',    'אופניים'),
  ('אליפטיקל',                        'Elliptical',                       'cardio',    'מכונה'),
  ('מדרגות',                          'Stair Climber',                    'cardio',    'מכונה'),
  ('קפיצה בחבל',                      'Jump Rope',                        'cardio',    'חבל'),
  ('הליכה בשיפוע על הליכון',           'Incline Treadmill Walk',           'cardio',    'הליכון')
) as t(name_he, name_en, muscle, equipment)
where not exists (
  select 1 from public.exercises e where e.owner_id is null and lower(e.name_en) = lower(t.name_en)
);

-- Form videos for the exercises above (same list as migrations/0009_more_exercise_videos.sql)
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
  ('Power Clean',                     'https://www.youtube.com/watch?v=ORGBFvyUwGs'),  -- 2:28 Peak Strength
  ('Farmer''s Walk',                  'https://www.youtube.com/watch?v=E94UNm8fD-4')   -- 2:43 Colossus Fitness
) as v(name_en, url)
where e.name_en = v.name_en and not e.is_custom;
