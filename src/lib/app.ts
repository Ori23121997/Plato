import Constants from 'expo-constants';

/** Shown in "Contact us"; the mail app opens addressed to it. */
export const SUPPORT_EMAIL = 'plato.gymapp@gmail.com';

/** Public web pages (repo plato-site on GitHub Pages): the App Store Support and Privacy Policy URLs. */
export const SITE_URL = 'https://ori23121997.github.io/plato-site';
export const SUPPORT_URL = `${SITE_URL}/support.html`;
export const PRIVACY_URL = `${SITE_URL}/privacy.html`;
export const TERMS_URL = `${SITE_URL}/terms.html`;

export const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';
