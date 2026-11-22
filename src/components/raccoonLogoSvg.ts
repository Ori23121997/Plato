// Single source of the Plato logo, shared by <RaccoonLogo> and scripts/render-icons.mjs.
// (The file and component keep their old names so nothing that imports them has to change.)
// Self-contained (no imports) so Node can load it directly for icon rendering.

const c = {
  bar: '#C9CCD3',
  green: '#2FA84F', // 10 kg
  yellow: '#F2C230', // 15 kg
  blue: '#2F6BF0', // 20 kg
  red: '#E63B2E', // 25 kg
};

/** Loaded bar: a barbell with four plates growing 10 → 25 kg, which also reads as a rising chart. */
export function raccoonLogoSvg({ mono = false }: { mono?: boolean } = {}): string {
  // mono: one solid color for Android's themed (monochrome) icon; the OS tints it.
  const f = (color: string) => (mono ? '#FFFFFF' : color);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect x="8" y="47" width="84" height="6" rx="3" fill="${f(c.bar)}"/>
  <rect x="16" y="41" width="10" height="18" rx="3" fill="${f(c.green)}"/>
  <rect x="29" y="34" width="11" height="32" rx="3" fill="${f(c.yellow)}"/>
  <rect x="43" y="26" width="12" height="48" rx="3" fill="${f(c.blue)}"/>
  <rect x="58" y="17" width="13" height="66" rx="3.5" fill="${f(c.red)}"/>
  <rect x="74" y="42" width="6" height="16" rx="2" fill="${f(c.bar)}"/>
</svg>`;
}
