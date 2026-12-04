import { youtubeId } from '../stats';

// The app has no Node type definitions (it runs on the phone); this test runs in Node under Jest.
declare const require: (module: string) => { readFileSync: (path: string, encoding: string) => string };
declare const __dirname: string;

// Every global strength exercise needs a form video (the "watch guide" link); cardio shows none.
// Reads supabase/seed.sql, the full list for a fresh database.
const seed = require('fs').readFileSync(`${__dirname}/../../../supabase/seed.sql`, 'utf8');

// SQL writes an apostrophe inside a string as '' ("Farmer''s Walk"): names must allow it, or such rows are
// silently skipped (that hid a missing video once). `sqlText` turns '' back into '.
const sqlText = (s: string) => s.replace(/''/g, "'");
// ('name_he', 'Name En', 'muscle', 'equipment'[, 'url'])
const exercises = [
  ...seed.matchAll(/^\s*\('(?:[^']|'')+',\s*'((?:[^']|'')+)',\s*'([a-z_]+)',\s*'(?:[^']|'')+'(?:,\s*'([^']+)')?\)/gm),
].map((m) => ({ name: sqlText(m[1]), muscle: m[2], url: m[3] }));
// ('Name En', 'https://…') rows of the "update … set default_youtube_url" blocks
const updates = new Map(
  [...seed.matchAll(/^\s*\('((?:[^']|'')+)',\s*'(https:\/\/www\.youtube\.com\/[^']+)'\)/gm)].map((m) => [sqlText(m[1]), m[2]]),
);

test('the seed lists the exercises', () => {
  expect(exercises.length).toBeGreaterThan(120);
});

test('names with an apostrophe are read too', () => {
  expect(exercises.map((e) => e.name)).toContain("Farmer's Walk");
});

test('every strength exercise has a direct YouTube video link', () => {
  const missing = exercises
    .filter((e) => e.muscle !== 'cardio')
    .filter((e) => !youtubeId(e.url ?? updates.get(e.name)))
    .map((e) => e.name);
  expect(missing).toEqual([]);
});

test('every video link points at an exercise that exists', () => {
  const names = new Set(exercises.map((e) => e.name));
  expect([...updates.keys()].filter((n) => !names.has(n))).toEqual([]);
});
