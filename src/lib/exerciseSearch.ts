// Forgiving exercise search. People type the same exercise many ways: "סקווט" / "סקוואט", "לחיצה חזה" /
// "לחיצת חזה", "בנץ'", "bench", or with a typo. A plain `includes` missed those, so users thought an
// exercise didn't exist and created duplicates. Matching runs in tiers, best first.

/** Common names people use → the words our exercise names use. Keys and values are already normalized. */
const SYNONYMS: [string, string][] = [
  ['בנצ פרס', 'לחיצת חזה'],
  ['בנצ', 'לחיצת חזה'],
  ['בנץ', 'לחיצת חזה'],
  ['ספסל', 'לחיצת חזה'],
  ['דאמבלס', 'משקולות'],
  ['דאמבל', 'משקולות'],
  ['דמבל', 'משקולות'],
  ['בר', 'מוט'],
  ['פרס', 'לחיצת'],
  ['לחיצה', 'לחיצת'],
  ['ביספס', 'כפיפת מרפקים'],
  ['בייספס', 'כפיפת מרפקים'],
  ['יד קדמית', 'כפיפת מרפקים'],
  ['קרל', 'כפיפת'],
  ['טריספס', 'פשיטת מרפקים'],
  ['טרייספס', 'פשיטת מרפקים'],
  ['יד אחורית', 'פשיטת מרפקים'],
  ['לאטס', 'פולי עליון'],
  ['לאט', 'פולי עליון'],
  ['פולדאון', 'פולי עליון'],
  ['פול דאון', 'פולי עליון'],
  ['רואינג', 'חתירה'],
  ['חתירות', 'חתירה'],
  ['פוש אפ', 'שכיבות סמיכה'],
  ['פושאפ', 'שכיבות סמיכה'],
  ['שכיבת סמיכה', 'שכיבות סמיכה'],
  ['פול אפ', 'מתח'],
  ['פולאפ', 'מתח'],
  ['צין אפ', 'מתח אחיזה הפוכה'],
  ['לאנגס', 'מכרעים'],
  ['לאנג', 'מכרעים'],
  ['מכרע', 'מכרעים'],
  ['קראנצ', 'כפיפות בטן'],
  ['דיפס', 'מקבילים'],
  ['קאף', 'תאומים'],
  ['שוקיים', 'תאומים'],
  ['כתף', 'כתפיים'],
  ['רגל', 'רגליים'],
  ['ברך', 'ברכיים'],
  ['ישבן', 'היפ'],
  ['טוסיק', 'היפ'],
  ['גלוטס', 'היפ'],
  ['שכמות', 'שראגס'],
  ['טרפזים', 'שראגס'],
];

const FINALS: Record<string, string> = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' };

/** Lower-case, no niqqud, no final letters, no quotes/geresh, punctuation → spaces. */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[֑-ׇ]/g, '')
    .replace(/[ךםןףץ]/g, (c) => FINALS[c])
    .replace(/['"`׳״’‘”“]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

/** Spelling-insensitive form: drops the Hebrew vowel letters (א ה ו י) that people add or leave out. */
function skeleton(word: string): string {
  const s = word.replace(/[אהוי]/g, '');
  return s.length >= 2 ? s : word;
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

/** The query as typed, plus versions with known nicknames replaced by our wording. */
function queryVariants(q: string): string[] {
  const out = new Set([q]);
  for (const [from, to] of SYNONYMS) {
    for (const v of [...out]) {
      const re = new RegExp(`(^| )${from}(?= |$)`, 'g');
      if (re.test(v)) out.add(v.replace(re, `$1${to}`));
    }
  }
  return [...out];
}

interface Searchable {
  name_he: string;
  name_en: string;
  equipment: string | null;
}

/** 0 = no match; higher = better. Exported for tests. */
export function matchScore(e: Searchable, query: string, extra = ''): number {
  const q = normalize(query);
  if (!q) return 1;
  const he = normalize(e.name_he);
  const en = normalize(e.name_en);
  const all = `${he} ${en} ${normalize(e.equipment ?? '')} ${normalize(extra)}`;
  const words = all.split(' ').filter(Boolean);
  const wordSkeletons = words.map(skeleton);
  const allSkeleton = wordSkeletons.join(' ');

  let best = 0;
  for (const v of queryVariants(q)) {
    const tokens = v.split(' ').filter((t) => t.length >= 2 || /\d/.test(t));
    if (tokens.length === 0) continue;
    let score = 0;
    if (he.includes(v) || en.includes(v)) score = he.startsWith(v) || en.startsWith(v) ? 110 : 100;
    else if (tokens.every((t) => all.includes(t))) score = 80;
    else if (tokens.every((t) => allSkeleton.includes(skeleton(t)))) score = 60;
    else if (
      tokens.every((t) => {
        const st = skeleton(t);
        if (st.length < 3) return allSkeleton.includes(st);
        const allowed = st.length >= 6 ? 2 : 1;
        // compare with each word, and with the word's start (the user may still be typing)
        return wordSkeletons.some(
          (w) => levenshtein(st, w) <= allowed || (w.length > st.length && levenshtein(st, w.slice(0, st.length)) <= allowed),
        );
      })
    )
      score = 40;
    if (v !== q) score -= 5; // a nickname match ranks just below the same match on the user's own words
    best = Math.max(best, score);
  }
  return best;
}

/** Matching exercises, best match first (ties keep the list's order). `extra` adds searchable text, e.g. the muscle name. */
export function searchExercises<T extends Searchable>(list: T[], query: string, extra: (e: T) => string = () => ''): T[] {
  if (!normalize(query)) return list;
  return list
    .map((e, i) => ({ e, i, s: matchScore(e, query, extra(e)) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((x) => x.e);
}
