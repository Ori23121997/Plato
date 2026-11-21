-- RaccoonReps: global exercise list (~60 popular gym exercises)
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
