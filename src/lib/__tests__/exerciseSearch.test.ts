import { normalize, searchExercises } from '../exerciseSearch';

const ex = (name_he: string, name_en: string, equipment: string | null = null) => ({ name_he, name_en, equipment });
const list = [
  ex('לחיצת חזה במוט', 'Barbell Bench Press', 'מוט'),
  ex('לחיצת חזה במשקולות', 'Dumbbell Bench Press', 'משקולות'),
  ex('סקוואט במוט', 'Barbell Back Squat', 'מוט'),
  ex('דדליפט', 'Deadlift', 'מוט'),
  ex('חתירה במוט', 'Barbell Row', 'מוט'),
  ex('פולי עליון', 'Lat Pulldown', 'כבלים'),
  ex('כפיפת מרפקים במשקולות', 'Dumbbell Curl', 'משקולות'),
  ex('שכיבות סמיכה', 'Push Up', 'משקל גוף'),
  ex('היפ ת\'ראסט', 'Barbell Hip Thrust', 'מוט'),
];
const first = (q: string) => searchExercises(list, q)[0]?.name_he;

test('normalize drops quotes, final letters and punctuation', () => {
  expect(normalize('בנץ\' פרס')).toBe('בנצ פרס');
  expect(normalize('  Hip-Thrust ')).toBe('hip thrust');
});

test('plain and English searches still work', () => {
  expect(first('דדליפט')).toBe('דדליפט');
  expect(first('bench')).toBe('לחיצת חזה במוט');
  expect(first('PULLDOWN')).toBe('פולי עליון');
});

test('spelling variants', () => {
  expect(first('סקווט')).toBe('סקוואט במוט');
  expect(first('סקוט')).toBe('סקוואט במוט');
  expect(first('לחיצה חזה')).toBe('לחיצת חזה במוט');
  expect(first('משקולת חזה')).toBe('לחיצת חזה במשקולות');
  expect(first('היפ טרסט')).toBe("היפ ת'ראסט");
});

test('words in any order', () => {
  expect(first('מוט חתירה')).toBe('חתירה במוט');
});

test('typos', () => {
  expect(first('דדליפת')).toBe('דדליפט');
  expect(first('שכיבת סמיכה')).toBe('שכיבות סמיכה');
});

test('nicknames', () => {
  expect(first("בנץ'")).toBe('לחיצת חזה במוט');
  expect(first('ביספס')).toBe('כפיפת מרפקים במשקולות');
  expect(first('לאט')).toBe('פולי עליון');
  expect(first('פוש אפ')).toBe('שכיבות סמיכה');
});

test('no match returns nothing', () => {
  expect(searchExercises(list, 'זומבה')).toHaveLength(0);
});
