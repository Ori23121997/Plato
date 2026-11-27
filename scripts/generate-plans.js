// The ready-made plans, in one place. `npm run plans` writes them to:
//   supabase/migrations/0010_plan_templates.sql  (the server copy; run it in the Supabase SQL editor)
//   src/data/builtinPlans.json                   (shipped inside the app, so the library is never empty)
// Edit the list below, then run `npm run plans`; planTemplates.test.ts checks the two copies match.
/* global __dirname */
// Strength exercise: [name_en, sets, reps_min, reps_max, rest_seconds]
// Cardio exercise:   { ex, sets, min, m, rest }  (minutes per segment, meters per segment or null)
const fs = require('fs');

const plans = [
  // ---------------- beginner ----------------
  {
    id: 'beginner-full-body', level: 'beginner', short: 'פול באדי', name: 'פול באדי למתחילים', days_per_week: 3,
    description: 'אימון אחד לכל הגוף, 3 פעמים בשבוע עם יום מנוחה ביניהם. מתאים לחודשים הראשונים בחדר הכושר: לומדים את התרגילים הבסיסיים ומעלים משקל בהדרגה.',
    days: [
      { name: 'גוף מלא', ex: [
        ['Goblet Squat', 3, 10, 12, 90], ['Machine Chest Press', 3, 10, 12, 90], ['Lat Pulldown', 3, 10, 12, 90],
        ['Dumbbell Romanian Deadlift', 3, 10, 12, 90], ['Seated Dumbbell Shoulder Press', 2, 10, 12, 75],
        ['Seated Cable Row', 2, 10, 12, 75], ['Crunch', 2, 12, 15, 60],
      ] },
    ],
  },
  {
    id: 'beginner-full-body-ab', level: 'beginner', short: 'פול באדי AB', name: 'פול באדי A/B', days_per_week: 3,
    description: 'שני אימוני גוף מלא שמתחלפים: A, B, A בשבוע אחד ו-B, A, B בשבוע הבא. יותר גיוון מתוכנית של אימון אחד, ועדיין 3 אימונים בשבוע.',
    days: [
      { name: 'A', ex: [
        ['Barbell Back Squat', 3, 8, 10, 120], ['Dumbbell Bench Press', 3, 8, 10, 90], ['Seated Cable Row', 3, 10, 12, 90],
        ['Dumbbell Lateral Raise', 2, 12, 15, 60], ['Dumbbell Curl', 2, 10, 12, 60], ['Crunch', 2, 12, 15, 60],
      ] },
      { name: 'B', ex: [
        ['Romanian Deadlift', 3, 8, 10, 120], ['Lat Pulldown', 3, 10, 12, 90], ['Seated Dumbbell Shoulder Press', 3, 8, 10, 90],
        ['Leg Press', 3, 10, 12, 90], ['Triceps Pushdown', 2, 10, 12, 60], ['Lying Leg Raise', 2, 10, 15, 60],
      ] },
    ],
  },
  {
    id: 'beginner-machines', level: 'beginner', short: 'מכונות', name: 'מכונות בלבד למתחילים', days_per_week: 3,
    description: 'רק מכונות, בלי מוטות חופשיים: קל ללמוד ובטוח להתחיל. אימון גוף מלא, 2–3 פעמים בשבוע.',
    days: [
      { name: 'גוף מלא', ex: [
        ['Leg Press', 3, 10, 12, 90], ['Machine Chest Press', 3, 10, 12, 90], ['Lat Pulldown', 3, 10, 12, 90],
        ['Seated Leg Curl', 3, 10, 12, 75], ['Machine Shoulder Press', 3, 10, 12, 75], ['Seated Machine Row', 3, 10, 12, 75],
        ['Leg Extension', 2, 12, 15, 60], ['Cable Crunch', 2, 12, 15, 60],
      ] },
    ],
  },
  {
    id: 'beginner-strength-5x5', level: 'beginner', short: 'כוח 5×5', name: 'כוח בסיסי A/B (5×5)', days_per_week: 3,
    description: 'שלושה תרגילים גדולים בכל אימון, 5 סטים של 5 חזרות. מחליפים A ו-B, 3 פעמים בשבוע, ומוסיפים מעט משקל בכל אימון שהצלחתם בו את כל החזרות.',
    days: [
      { name: 'A', ex: [['Barbell Back Squat', 5, 5, 5, 180], ['Barbell Bench Press', 5, 5, 5, 180], ['Barbell Row', 5, 5, 5, 150]] },
      { name: 'B', ex: [['Barbell Back Squat', 5, 5, 5, 180], ['Overhead Press', 5, 5, 5, 180], ['Deadlift', 1, 5, 5, 180]] },
    ],
  },
  {
    id: 'beginner-upper-lower', level: 'beginner', short: 'עליון/תחתון', name: 'עליון/תחתון למתחילים', days_per_week: 4,
    description: 'יום לפלג גוף עליון ויום לרגליים. 4 אימונים בשבוע: עליון, תחתון, מנוחה, עליון, תחתון. צעד טוב אחרי כמה חודשים של פול באדי.',
    days: [
      { name: 'עליון', ex: [
        ['Dumbbell Bench Press', 3, 8, 12, 90], ['Lat Pulldown', 3, 8, 12, 90], ['Seated Dumbbell Shoulder Press', 3, 10, 12, 75],
        ['Seated Cable Row', 3, 10, 12, 75], ['Dumbbell Curl', 2, 10, 12, 60], ['Triceps Pushdown', 2, 10, 12, 60],
      ] },
      { name: 'תחתון', ex: [
        ['Goblet Squat', 3, 10, 12, 90], ['Dumbbell Romanian Deadlift', 3, 10, 12, 90], ['Leg Press', 3, 10, 12, 90],
        ['Lying Leg Curl', 2, 10, 12, 60], ['Standing Calf Raise', 3, 12, 15, 60], ['Crunch', 2, 12, 15, 60],
      ] },
    ],
  },

  // ---------------- intermediate ----------------
  {
    id: 'intermediate-ppl', level: 'intermediate', short: 'PPL', name: 'פוש/פול/רגליים', days_per_week: 3,
    description: 'הפיצול הקלאסי: פוש (חזה, כתפיים, יד אחורית), פול (גב, יד קדמית) ורגליים. 3 ימים בשבוע, או 6 אם מסובבים פעמיים.',
    days: [
      { name: 'פוש', ex: [
        ['Barbell Bench Press', 4, 6, 8, 150], ['Incline Dumbbell Press', 3, 8, 10, 120], ['Seated Dumbbell Shoulder Press', 3, 8, 10, 90],
        ['Dumbbell Lateral Raise', 3, 12, 15, 60], ['Cable Crossover', 3, 12, 15, 60], ['Rope Triceps Pushdown', 3, 10, 12, 60],
      ] },
      { name: 'פול', ex: [
        ['Deadlift', 3, 5, 5, 180], ['Pull Up', 3, 6, 10, 120], ['Barbell Row', 3, 8, 10, 120],
        ['Face Pull', 3, 12, 15, 60], ['Barbell Curl', 3, 8, 10, 60], ['Hammer Curl', 3, 10, 12, 60],
      ] },
      { name: 'רגליים', ex: [
        ['Barbell Back Squat', 4, 6, 8, 180], ['Romanian Deadlift', 3, 8, 10, 120], ['Leg Press', 3, 10, 12, 90],
        ['Lying Leg Curl', 3, 10, 12, 75], ['Standing Calf Raise', 4, 10, 15, 60], ['Hanging Leg Raise', 3, 10, 12, 60],
      ] },
    ],
  },
  {
    id: 'intermediate-upper-lower', level: 'intermediate', short: 'עליון/תחתון 4', name: 'עליון/תחתון 4 ימים', days_per_week: 4,
    description: 'שני אימוני עליון ושני אימוני תחתון שונים בשבוע: A מתמקד בתרגילים כבדים, B בתרגילים משלימים. כל שריר מתאמן פעמיים בשבוע.',
    days: [
      { name: 'עליון A', ex: [
        ['Barbell Bench Press', 4, 6, 8, 150], ['Barbell Row', 4, 6, 8, 120], ['Overhead Press', 3, 8, 10, 120],
        ['Lat Pulldown', 3, 10, 12, 90], ['Skull Crusher', 3, 10, 12, 60], ['EZ Bar Curl', 3, 10, 12, 60],
      ] },
      { name: 'תחתון A', ex: [
        ['Barbell Back Squat', 4, 6, 8, 180], ['Romanian Deadlift', 3, 8, 10, 120], ['Walking Lunges', 3, 10, 12, 90],
        ['Seated Leg Curl', 3, 10, 12, 75], ['Standing Calf Raise', 4, 10, 15, 60],
      ] },
      { name: 'עליון B', ex: [
        ['Incline Dumbbell Press', 4, 8, 10, 120], ['Pull Up', 4, 6, 10, 120], ['Seated Dumbbell Shoulder Press', 3, 10, 12, 90],
        ['Seated Cable Row', 3, 10, 12, 90], ['Dumbbell Lateral Raise', 3, 12, 15, 60], ['Hammer Curl', 2, 10, 12, 60],
        ['Overhead Triceps Extension', 2, 10, 12, 60],
      ] },
      { name: 'תחתון B', ex: [
        ['Deadlift', 3, 5, 5, 180], ['Front Squat', 3, 6, 8, 150], ['Bulgarian Split Squat', 3, 8, 10, 90],
        ['Leg Extension', 3, 12, 15, 60], ['Seated Calf Raise', 3, 12, 15, 60], ['Cable Crunch', 3, 12, 15, 60],
      ] },
    ],
  },
  {
    id: 'intermediate-abc', level: 'intermediate', short: 'ABC', name: 'A/B/C', days_per_week: 3,
    description: 'פיצול לשלושה ימים: A חזה ויד אחורית, B גב ויד קדמית, C רגליים וכתפיים. 3 ימים בשבוע, או מסובבים ברצף.',
    days: [
      { name: 'A – חזה ויד אחורית', ex: [
        ['Barbell Bench Press', 4, 6, 8, 150], ['Incline Dumbbell Press', 3, 8, 10, 120], ['Pec Deck Machine', 3, 12, 15, 60],
        ['Close Grip Bench Press', 3, 8, 10, 90], ['Rope Triceps Pushdown', 3, 10, 12, 60],
      ] },
      { name: 'B – גב ויד קדמית', ex: [
        ['Pull Up', 4, 6, 10, 120], ['Barbell Row', 4, 8, 10, 120], ['Seated Cable Row', 3, 10, 12, 90],
        ['Straight Arm Pulldown', 3, 12, 15, 60], ['Barbell Curl', 3, 8, 10, 60], ['Hammer Curl', 3, 10, 12, 60],
      ] },
      { name: 'C – רגליים וכתפיים', ex: [
        ['Barbell Back Squat', 4, 6, 8, 180], ['Romanian Deadlift', 3, 8, 10, 120], ['Leg Press', 3, 10, 12, 90],
        ['Overhead Press', 3, 8, 10, 120], ['Dumbbell Lateral Raise', 3, 12, 15, 60], ['Reverse Fly', 3, 12, 15, 60],
      ] },
    ],
  },
  {
    id: 'intermediate-full-body-muscle', level: 'intermediate', short: 'פול באדי שריר', name: 'פול באדי לבניית שריר', days_per_week: 3,
    description: 'שלושה אימוני גוף מלא שונים (A, B, C), 3 פעמים בשבוע. כל שריר מתאמן 3 פעמים בשבוע בנפח בינוני, טוב למי שמעדיף אימונים פחות ארוכים.',
    days: [
      { name: 'A', ex: [
        ['Barbell Back Squat', 3, 8, 10, 150], ['Barbell Bench Press', 3, 8, 10, 120], ['Lat Pulldown', 3, 10, 12, 90],
        ['Lying Leg Curl', 3, 10, 12, 75], ['Dumbbell Lateral Raise', 3, 12, 15, 60], ['EZ Bar Curl', 2, 10, 12, 60],
      ] },
      { name: 'B', ex: [
        ['Romanian Deadlift', 3, 8, 10, 150], ['Overhead Press', 3, 8, 10, 120], ['Chest Supported Dumbbell Row', 3, 10, 12, 90],
        ['Bulgarian Split Squat', 3, 10, 12, 90], ['Cable Crossover', 3, 12, 15, 60], ['Overhead Triceps Extension', 2, 10, 12, 60],
      ] },
      { name: 'C', ex: [
        ['Leg Press', 3, 10, 12, 120], ['Incline Dumbbell Press', 3, 8, 10, 120], ['Pull Up', 3, 6, 10, 120],
        ['Barbell Hip Thrust', 3, 8, 12, 90], ['Face Pull', 3, 12, 15, 60], ['Hanging Leg Raise', 3, 10, 12, 60],
      ] },
    ],
  },
  {
    id: 'intermediate-strength-running', level: 'intermediate', short: 'כוח + ריצה', name: 'כוח + ריצה', days_per_week: 4,
    description: 'שני אימוני כוח ושני אימוני ריצה בשבוע: ריצה קלה ארוכה ואימון אינטרוולים. לשמור על כוח ושריר תוך שיפור הכושר.',
    days: [
      { name: 'כוח A', ex: [
        ['Barbell Back Squat', 4, 6, 8, 150], ['Barbell Bench Press', 4, 6, 8, 150], ['Barbell Row', 3, 8, 10, 120],
        ['Dead Bug', 3, 8, 10, 60],
      ] },
      { name: 'כוח B', ex: [
        ['Deadlift', 3, 5, 5, 180], ['Overhead Press', 3, 6, 8, 120], ['Pull Up', 3, 6, 10, 120], ['Walking Lunges', 3, 10, 12, 90],
      ] },
      { name: 'ריצה קלה', ex: [{ ex: 'Treadmill Running', sets: 1, min: 30, m: 5000, rest: 60 }] },
      { name: 'אינטרוולים', ex: [{ ex: 'Treadmill Running', sets: 6, min: 2, m: 400, rest: 90 }] },
    ],
  },

  // ---------------- advanced ----------------
  {
    id: 'advanced-ppl-6', level: 'advanced', short: 'PPL 6', name: 'פוש/פול/רגליים 6 ימים', days_per_week: 6,
    description: 'כל שריר פעמיים בשבוע, בשתי גרסאות שונות של כל יום: A כבדה יותר, B עם יותר חזרות. 6 ימים ברצף ויום מנוחה.',
    days: [
      { name: 'פוש A', ex: [
        ['Barbell Bench Press', 4, 5, 7, 180], ['Overhead Press', 3, 6, 8, 150], ['Incline Dumbbell Press', 3, 8, 10, 120],
        ['Cable Lateral Raise', 4, 12, 15, 60], ['Skull Crusher', 3, 8, 10, 75], ['Rope Triceps Pushdown', 3, 12, 15, 60],
      ] },
      { name: 'פול A', ex: [
        ['Deadlift', 4, 4, 6, 180], ['Pull Up', 4, 6, 10, 120], ['Pendlay Row', 3, 6, 8, 120],
        ['Face Pull', 3, 15, 20, 60], ['Barbell Curl', 3, 8, 10, 75], ['Hammer Curl', 3, 10, 12, 60],
      ] },
      { name: 'רגליים A', ex: [
        ['Barbell Back Squat', 4, 5, 7, 180], ['Romanian Deadlift', 3, 8, 10, 150], ['Leg Press', 3, 10, 12, 120],
        ['Lying Leg Curl', 3, 10, 12, 75], ['Standing Calf Raise', 4, 10, 15, 60], ['Hanging Leg Raise', 3, 10, 15, 60],
      ] },
      { name: 'פוש B', ex: [
        ['Incline Barbell Bench Press', 4, 6, 8, 150], ['Seated Dumbbell Shoulder Press', 3, 8, 10, 120], ['Chest Dips', 3, 8, 12, 120],
        ['Low to High Cable Fly', 3, 12, 15, 60], ['Dumbbell Lateral Raise', 4, 12, 20, 60], ['Overhead Triceps Extension', 3, 10, 12, 60],
      ] },
      { name: 'פול B', ex: [
        ['Barbell Row', 4, 6, 8, 150], ['Lat Pulldown', 4, 8, 12, 90], ['Chest Supported Dumbbell Row', 3, 10, 12, 90],
        ['Reverse Pec Deck', 3, 12, 15, 60], ['Incline Dumbbell Curl', 3, 10, 12, 60], ['Cable Hammer Curl', 3, 12, 15, 60],
      ] },
      { name: 'רגליים B', ex: [
        ['Front Squat', 4, 6, 8, 180], ['Barbell Hip Thrust', 4, 8, 10, 120], ['Bulgarian Split Squat', 3, 8, 10, 90],
        ['Leg Extension', 3, 12, 15, 60], ['Seated Leg Curl', 3, 10, 12, 60], ['Seated Calf Raise', 4, 12, 15, 60],
      ] },
    ],
  },
  {
    id: 'advanced-split-5', level: 'advanced', short: 'פיצול 5', name: 'פיצול 5 ימים', days_per_week: 5,
    description: 'יום לכל קבוצת שרירים: חזה, גב, כתפיים, רגליים וידיים. נפח גבוה לכל שריר פעם בשבוע, למתאמנים ותיקים.',
    days: [
      { name: 'חזה', ex: [
        ['Barbell Bench Press', 4, 6, 8, 150], ['Incline Dumbbell Press', 4, 8, 10, 120], ['Machine Chest Press', 3, 10, 12, 90],
        ['Cable Crossover', 3, 12, 15, 60], ['Chest Dips', 3, 10, 12, 90],
      ] },
      { name: 'גב', ex: [
        ['Deadlift', 4, 4, 6, 180], ['Pull Up', 4, 6, 10, 120], ['T-Bar Row', 3, 8, 10, 120],
        ['Single Arm Cable Row', 3, 10, 12, 75], ['Straight Arm Pulldown', 3, 12, 15, 60],
      ] },
      { name: 'כתפיים', ex: [
        ['Overhead Press', 4, 6, 8, 150], ['Arnold Press', 3, 8, 10, 90], ['Cable Lateral Raise', 4, 12, 15, 60],
        ['Reverse Pec Deck', 3, 12, 15, 60], ['Barbell Shrug', 3, 10, 12, 75],
      ] },
      { name: 'רגליים', ex: [
        ['Barbell Back Squat', 4, 6, 8, 180], ['Leg Press', 4, 10, 12, 120], ['Romanian Deadlift', 3, 8, 10, 120],
        ['Leg Extension', 3, 12, 15, 60], ['Lying Leg Curl', 3, 10, 12, 60], ['Standing Calf Raise', 4, 12, 15, 60],
      ] },
      { name: 'ידיים', ex: [
        ['Close Grip Bench Press', 4, 6, 8, 120], ['Barbell Curl', 4, 8, 10, 75], ['Skull Crusher', 3, 10, 12, 75],
        ['Incline Dumbbell Curl', 3, 10, 12, 60], ['Rope Triceps Pushdown', 3, 12, 15, 60], ['Hammer Curl', 3, 10, 12, 60],
      ] },
    ],
  },
  {
    id: 'advanced-powerbuilding', level: 'advanced', short: 'פאוורבילדינג', name: 'פאוורבילדינג 4 ימים', days_per_week: 4,
    description: 'כל אימון נפתח בתרגיל כוח כבד (סקוואט, לחיצת חזה, דדליפט או לחיצת כתפיים) בחזרות נמוכות, וממשיך בתרגילי עזר לבניית שריר.',
    days: [
      { name: 'יום סקוואט', ex: [
        ['Barbell Back Squat', 5, 3, 5, 210], ['Front Squat', 3, 6, 8, 150], ['Bulgarian Split Squat', 3, 8, 10, 90],
        ['Lying Leg Curl', 3, 10, 12, 60], ['Ab Wheel Rollout', 3, 8, 12, 60],
      ] },
      { name: 'יום לחיצת חזה', ex: [
        ['Barbell Bench Press', 5, 3, 5, 210], ['Incline Dumbbell Press', 3, 8, 10, 120], ['Seated Cable Row', 3, 10, 12, 90],
        ['Dumbbell Lateral Raise', 3, 12, 15, 60], ['Rope Triceps Pushdown', 3, 12, 15, 60],
      ] },
      { name: 'יום דדליפט', ex: [
        ['Deadlift', 5, 2, 4, 240], ['Romanian Deadlift', 3, 6, 8, 150], ['Pull Up', 4, 6, 10, 120],
        ['Barbell Hip Thrust', 3, 8, 10, 90], ['Hanging Leg Raise', 3, 10, 12, 60],
      ] },
      { name: 'יום לחיצת כתפיים', ex: [
        ['Overhead Press', 5, 3, 5, 180], ['Close Grip Bench Press', 3, 6, 8, 150], ['Barbell Row', 4, 6, 8, 120],
        ['Face Pull', 3, 15, 20, 60], ['EZ Bar Curl', 3, 8, 10, 60],
      ] },
    ],
  },
  {
    id: 'advanced-arnold-split', level: 'advanced', short: 'ארנולד', name: 'פיצול ארנולד', days_per_week: 6,
    description: 'הפיצול שארנולד שוורצנגר התאמן בו: חזה וגב יחד, כתפיים וידיים, ורגליים. כל יום פעמיים בשבוע, 6 אימונים. נפח גבוה מאוד.',
    days: [
      { name: 'חזה וגב', ex: [
        ['Barbell Bench Press', 4, 6, 8, 150], ['Pull Up', 4, 6, 10, 120], ['Incline Dumbbell Press', 3, 8, 10, 120],
        ['Barbell Row', 3, 8, 10, 120], ['Dumbbell Fly', 3, 10, 12, 60], ['Straight Arm Pulldown', 3, 12, 15, 60],
      ] },
      { name: 'כתפיים וידיים', ex: [
        ['Overhead Press', 4, 6, 8, 150], ['Dumbbell Lateral Raise', 4, 12, 15, 60], ['Reverse Fly', 3, 12, 15, 60],
        ['Barbell Curl', 4, 8, 10, 75], ['Skull Crusher', 4, 8, 10, 75], ['Concentration Curl', 3, 10, 12, 60],
        ['Triceps Kickback', 3, 12, 15, 60],
      ] },
      { name: 'רגליים', ex: [
        ['Barbell Back Squat', 5, 6, 8, 180], ['Romanian Deadlift', 4, 8, 10, 150], ['Leg Press', 3, 10, 12, 120],
        ['Leg Extension', 3, 12, 15, 60], ['Lying Leg Curl', 3, 10, 12, 60], ['Standing Calf Raise', 5, 10, 15, 60],
      ] },
    ],
  },
  {
    id: 'advanced-power-volume', level: 'advanced', short: 'כוח ונפח', name: 'עליון/תחתון כוח ונפח', days_per_week: 4,
    description: 'שני ימי כוח (חזרות נמוכות, משקל כבד) ושני ימי נפח (יותר חזרות וסטים). משלב עלייה בכוח עם בניית שריר.',
    days: [
      { name: 'עליון כוח', ex: [
        ['Barbell Bench Press', 4, 3, 5, 180], ['Barbell Row', 4, 3, 5, 180], ['Overhead Press', 3, 5, 7, 150],
        ['Pull Up', 3, 5, 8, 120], ['Barbell Curl', 2, 6, 8, 75], ['Skull Crusher', 2, 6, 8, 75],
      ] },
      { name: 'תחתון כוח', ex: [
        ['Barbell Back Squat', 4, 3, 5, 210], ['Deadlift', 3, 3, 5, 210], ['Leg Press', 3, 8, 10, 120],
        ['Lying Leg Curl', 3, 6, 8, 90], ['Standing Calf Raise', 4, 8, 10, 60],
      ] },
      { name: 'עליון נפח', ex: [
        ['Incline Dumbbell Press', 4, 8, 12, 120], ['Seated Cable Row', 4, 8, 12, 90], ['Seated Dumbbell Shoulder Press', 3, 10, 12, 90],
        ['Lat Pulldown', 3, 10, 12, 90], ['Cable Lateral Raise', 3, 12, 15, 60], ['Incline Dumbbell Curl', 3, 10, 12, 60],
        ['Rope Triceps Pushdown', 3, 12, 15, 60],
      ] },
      { name: 'תחתון נפח', ex: [
        ['Front Squat', 3, 8, 10, 150], ['Romanian Deadlift', 3, 8, 12, 120], ['Walking Lunges', 3, 10, 12, 90],
        ['Leg Extension', 3, 12, 15, 60], ['Seated Leg Curl', 3, 12, 15, 60], ['Seated Calf Raise', 4, 12, 15, 60],
      ] },
    ],
  },
];

// ---- to the stored JSON shape: { name, exercises: [{ ex, sets, reps_min, reps_max, rest, duration_sec?, distance_m? }] }
const days = (p) =>
  p.days.map((d) => ({
    name: d.name,
    exercises: d.ex.map((e) =>
      Array.isArray(e)
        ? { ex: e[0], sets: e[1], reps_min: e[2], reps_max: e[3], rest: e[4] }
        : { ex: e.ex, sets: e.sets, reps_min: 8, reps_max: 12, rest: e.rest, duration_sec: e.min * 60, distance_m: e.m },
    ),
  }));

// Purpose filter (same values as profiles.goal) and the cover picture the app draws for each plan.
const meta = {
  'beginner-full-body': [['muscle', 'cut'], 'kettlebell'],
  'beginner-full-body-ab': [['muscle', 'cut'], 'dumbbell'],
  'beginner-machines': [['muscle', 'cut'], 'machine'],
  'beginner-strength-5x5': [['strength'], 'barbell'],
  'beginner-upper-lower': [['muscle'], 'dumbbell'],
  'intermediate-ppl': [['muscle'], 'barbell'],
  'intermediate-upper-lower': [['muscle', 'strength'], 'dumbbell'],
  'intermediate-abc': [['muscle'], 'machine'],
  'intermediate-full-body-muscle': [['muscle'], 'kettlebell'],
  'intermediate-strength-running': [['cut', 'strength'], 'run'],
  'advanced-ppl-6': [['muscle'], 'barbell'],
  'advanced-split-5': [['muscle'], 'machine'],
  'advanced-powerbuilding': [['strength', 'muscle'], 'barbell'],
  'advanced-arnold-split': [['muscle'], 'dumbbell'],
  'advanced-power-volume': [['strength', 'muscle'], 'kettlebell'],
};
for (const p of plans) if (!meta[p.id]) throw new Error(`no goals/cover for ${p.id}`);

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const rows = plans.map(
  (p, i) =>
    `  (${q(p.id)}, ${q(p.level)}, ${i + 1}, ${q(p.name)}, ${q(p.short)}, ${q(p.description)}, ${p.days_per_week},\n   ${q(JSON.stringify(days(p)))}::jsonb, '{${meta[p.id][0].join(',')}}', '${meta[p.id][1]}')`,
);

const sql = `-- Ready-made plans ("plan library"): 15 classic programs by level. A user copies one into their own
-- plans (one program per day) and edits the copy; these rows are read-only for everyone.
-- days: [{ name, exercises: [{ ex (exercises.name_en), sets, reps_min, reps_max, rest, duration_sec?, distance_m? }] }]
-- Run in the Supabase SQL editor; safe to run again (updates the plans in place). Generated from the plan
-- list; src/lib/__tests__/planTemplates.test.ts checks every exercise name exists.

create table if not exists public.plan_templates (
  id             text primary key,
  level          level_t not null,
  sort           int not null default 0,
  name_he        text not null,
  short_he       text not null check (char_length(short_he) between 1 and 16),
  description_he text not null,
  days_per_week  int not null check (days_per_week between 1 and 7),
  days           jsonb not null,
  goals          text[] not null default '{}', -- muscle | cut | strength, like profiles.goal
  cover          text                          -- which picture the app draws: barbell | dumbbell | kettlebell | machine | run
);
-- for a database where an earlier version of this file already created the table
alter table public.plan_templates add column if not exists goals text[] not null default '{}';
alter table public.plan_templates add column if not exists cover text;

alter table public.plan_templates enable row level security;
drop policy if exists plan_templates_read on public.plan_templates;
create policy plan_templates_read on public.plan_templates for select using (true);
grant select on public.plan_templates to anon, authenticated;

insert into public.plan_templates (id, level, sort, name_he, short_he, description_he, days_per_week, days, goals, cover)
values
${rows.join(',\n')}
on conflict (id) do update set
  level = excluded.level, sort = excluded.sort, name_he = excluded.name_he, short_he = excluded.short_he,
  description_he = excluded.description_he, days_per_week = excluded.days_per_week, days = excluded.days,
  goals = excluded.goals, cover = excluded.cover;
`;

const root = `${__dirname}/..`;
fs.writeFileSync(`${root}/supabase/migrations/0010_plan_templates.sql`, sql);

// The same rows, in the shape the app reads from the server (PlanTemplate in src/types/models.ts).
const builtin = plans.map((p, i) => ({
  id: p.id,
  level: p.level,
  sort: i + 1,
  name_he: p.name,
  short_he: p.short,
  description_he: p.description,
  days_per_week: p.days_per_week,
  days: days(p),
  goals: meta[p.id][0],
  cover: meta[p.id][1],
}));
fs.writeFileSync(`${root}/src/data/builtinPlans.json`, `${JSON.stringify(builtin, null, 1)}\n`);

console.log(`${plans.length} plans, ${plans.reduce((n, p) => n + p.days.length, 0)} days`);
for (const p of plans) {
  const longest = Math.max(...p.days.map((d) => `${p.short} · ${d.name}`.length));
  if (longest > 40) console.log('NICKNAME TOO LONG', p.id, longest);
}
