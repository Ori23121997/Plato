import { reloadAppAsync } from 'expo';
import Storage from 'expo-sqlite/kv-store';
import { I18nManager } from 'react-native';

import { en } from './en';
import { he } from './he';

export type Strings = typeof he;
export type Lang = 'he' | 'en';

const KEY = 'plato-language';

// Read synchronously at startup, so every screen (and module-level option lists) gets the right
// language on the first render. Changing it reloads the app, which also flips RTL ⇄ LTR.
function savedLanguage(): Lang {
  try {
    return Storage.getItemSync(KEY) === 'en' ? 'en' : 'he';
  } catch {
    return 'he';
  }
}

export const lang: Lang = savedLanguage();
export const isRTL = lang === 'he';
/** For toLocaleDateString / the date picker. */
export const locale = lang === 'en' ? 'en-US' : 'he-IL';
/** All UI text in the chosen language. */
export const tr: Strings = lang === 'en' ? en : he;

/**
 * Text-field alignment for the current language. iOS TextInput isn't flipped by RTL layout, so
 * Hebrew needs physical right alignment; English uses left.
 */
export const inputAlign = {
  textAlign: isRTL ? 'right' : 'left',
  writingDirection: isRTL ? 'rtl' : 'ltr',
} as const;

/** Exercise name in the app's language (custom exercises only have the name the user typed). */
export const exerciseName = (e: { name_he: string; name_en: string }) => (lang === 'en' ? e.name_en || e.name_he : e.name_he);

/** Hebrew ⇄ English: saves the choice, sets the layout direction and restarts the app. */
export async function setLanguage(next: Lang) {
  if (next === lang) return;
  Storage.setItemSync(KEY, next);
  I18nManager.allowRTL(next === 'he');
  I18nManager.forceRTL(next === 'he');
  await reloadAppAsync();
}

/** Called once at startup: if the native direction doesn't match the language yet, fix it and reload. */
export function syncLayoutDirection() {
  if (I18nManager.isRTL === isRTL) return;
  I18nManager.allowRTL(isRTL);
  I18nManager.forceRTL(isRTL);
  setTimeout(() => void reloadAppAsync(), 0);
}
