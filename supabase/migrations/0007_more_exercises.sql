-- More global exercises (about 65). Safe to run again: an exercise is only added if no global exercise
-- with the same English name exists. Run it in the Supabase SQL editor; the app picks them up on the
-- next sync. No form videos yet (default_youtube_url is null; the guide button isn't on any screen).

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
