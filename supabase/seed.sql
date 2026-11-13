-- RaccoonReps: global exercise list (~60 popular gym exercises)
-- default_youtube_url points to a YouTube search for a proper-form guide.
-- Replace any of them with a specific curated video URL whenever you like.

insert into public.exercises (name_he, name_en, muscle_group, equipment, default_youtube_url)
select name_he, name_en, muscle::muscle_t, equipment,
       'https://www.youtube.com/results?search_query=' || replace(name_en || ' proper form', ' ', '+')
from (values
  -- chest
  ('לחיצת חזה במוט',              'Barbell Bench Press',          'chest',     'מוט'),
  ('לחיצת חזה בשיפוע חיובי במוט',  'Incline Barbell Bench Press',  'chest',     'מוט'),
  ('לחיצת חזה במשקולות',          'Dumbbell Bench Press',         'chest',     'משקולות'),
  ('לחיצת חזה בשיפוע במשקולות',    'Incline Dumbbell Press',       'chest',     'משקולות'),
  ('לחיצת חזה בשיפוע שלילי',       'Decline Bench Press',          'chest',     'מוט'),
  ('פרפר במשקולות',               'Dumbbell Fly',                 'chest',     'משקולות'),
  ('פרפר במכונה',                 'Pec Deck Machine',             'chest',     'מכונה'),
  ('קרוס אובר בכבלים',            'Cable Crossover',              'chest',     'כבלים'),
  ('שכיבות סמיכה',                'Push Up',                      'chest',     'משקל גוף'),
  ('מקבילים (חזה)',               'Chest Dips',                   'chest',     'משקל גוף'),
  ('לחיצת חזה במכונה',            'Machine Chest Press',          'chest',     'מכונה'),

  -- back
  ('דדליפט',                      'Deadlift',                     'back',      'מוט'),
  ('מתח',                         'Pull Up',                      'back',      'משקל גוף'),
  ('מתח אחיזה הפוכה',              'Chin Up',                      'back',      'משקל גוף'),
  ('פולי עליון',                  'Lat Pulldown',                 'back',      'כבלים'),
  ('חתירה במוט',                  'Barbell Row',                  'back',      'מוט'),
  ('חתירה במשקולת יד אחת',         'One Arm Dumbbell Row',         'back',      'משקולות'),
  ('חתירה בכבל בישיבה',            'Seated Cable Row',             'back',      'כבלים'),
  ('חתירת T-בר',                  'T-Bar Row',                    'back',      'מוט'),
  ('פולאובר בכבל',                'Straight Arm Pulldown',        'back',      'כבלים'),
  ('היפר אקסטנשן',                'Back Extension',               'back',      'מכונה'),
  ('פייס פול',                    'Face Pull',                    'back',      'כבלים'),

  -- legs
  ('סקוואט במוט',                 'Barbell Back Squat',           'legs',      'מוט'),
  ('סקוואט קדמי',                 'Front Squat',                  'legs',      'מוט'),
  ('לחיצת רגליים',                'Leg Press',                    'legs',      'מכונה'),
  ('דדליפט רומני',                'Romanian Deadlift',            'legs',      'מוט'),
  ('מכרעים במשקולות',             'Dumbbell Lunges',              'legs',      'משקולות'),
  ('סקוואט בולגרי',               'Bulgarian Split Squat',        'legs',      'משקולות'),
  ('פשיטת ברכיים',                'Leg Extension',                'legs',      'מכונה'),
  ('כפיפת ברכיים בשכיבה',          'Lying Leg Curl',               'legs',      'מכונה'),
  ('כפיפת ברכיים בישיבה',          'Seated Leg Curl',              'legs',      'מכונה'),
  ('האק סקוואט',                  'Hack Squat',                   'legs',      'מכונה'),
  ('גובלט סקוואט',                'Goblet Squat',                 'legs',      'משקולות'),
  ('היפ ת''ראסט',                 'Barbell Hip Thrust',           'legs',      'מוט'),
  ('תאומים בעמידה',               'Standing Calf Raise',          'legs',      'מכונה'),
  ('תאומים בישיבה',               'Seated Calf Raise',            'legs',      'מכונה'),

  -- shoulders
  ('לחיצת כתפיים במוט',           'Overhead Press',               'shoulders', 'מוט'),
  ('לחיצת כתפיים במשקולות',        'Seated Dumbbell Shoulder Press','shoulders','משקולות'),
  ('ארנולד פרס',                  'Arnold Press',                 'shoulders', 'משקולות'),
  ('הרחקת כתפיים לצדדים',          'Dumbbell Lateral Raise',       'shoulders', 'משקולות'),
  ('הרחקה לצדדים בכבל',           'Cable Lateral Raise',          'shoulders', 'כבלים'),
  ('הרמה קדמית',                  'Front Raise',                  'shoulders', 'משקולות'),
  ('פרפר הפוך',                   'Reverse Fly',                  'shoulders', 'משקולות'),
  ('חתירה אנכית',                 'Upright Row',                  'shoulders', 'מוט'),
  ('שראגס',                       'Dumbbell Shrug',               'shoulders', 'משקולות'),

  -- arms
  ('כפיפת מרפקים במוט',           'Barbell Curl',                 'arms',      'מוט'),
  ('כפיפת מרפקים במשקולות',        'Dumbbell Curl',                'arms',      'משקולות'),
  ('פטישים',                      'Hammer Curl',                  'arms',      'משקולות'),
  ('כפיפת מרפקים בספסל סקוט',      'Preacher Curl',                'arms',      'מוט'),
  ('כפיפת מרפקים בכבל',           'Cable Curl',                   'arms',      'כבלים'),
  ('פשיטת מרפקים בכבל',           'Triceps Pushdown',             'arms',      'כבלים'),
  ('פשיטת מרפקים מעל הראש',        'Overhead Triceps Extension',   'arms',      'משקולות'),
  ('סקל קראשר',                   'Skull Crusher',                'arms',      'מוט'),
  ('לחיצת חזה צרה',               'Close Grip Bench Press',       'arms',      'מוט'),
  ('מקבילים (יד אחורית)',          'Triceps Dips',                 'arms',      'משקל גוף'),

  -- core
  ('פלאנק',                       'Plank',                        'core',      'משקל גוף'),
  ('כפיפות בטן',                  'Crunch',                       'core',      'משקל גוף'),
  ('הרמות רגליים בתלייה',          'Hanging Leg Raise',            'core',      'משקל גוף'),
  ('כפיפות בטן בכבל',             'Cable Crunch',                 'core',      'כבלים'),
  ('טוויסט רוסי',                 'Russian Twist',                'core',      'משקל גוף'),
  ('גלגלת בטן',                   'Ab Wheel Rollout',             'core',      'גלגלת'),

  -- full body / cardio
  ('קטלבל סווינג',                'Kettlebell Swing',             'full_body', 'קטלבל'),
  ('ברפי',                        'Burpee',                       'full_body', 'משקל גוף'),
  ('ריצה על הליכון',              'Treadmill Running',            'cardio',    'הליכון'),
  ('חתירה במכונה',                'Rowing Machine',               'cardio',    'מכונה')
) as t(name_he, name_en, muscle, equipment);
