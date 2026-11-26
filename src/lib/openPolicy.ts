import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';

import { PRIVACY_URL, TERMS_URL } from './app';

/**
 * Opens the public web page (the same URL given to the App Store) in an in-app Safari sheet.
 * Offline, or if the sheet can't open, falls back to the copy built into the app.
 */
export async function openPolicy(kind: 'privacy' | 'terms') {
  try {
    await WebBrowser.openBrowserAsync(kind === 'privacy' ? PRIVACY_URL : TERMS_URL, {
      presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
    });
  } catch {
    router.push(kind === 'privacy' ? '/privacy' : '/terms');
  }
}
