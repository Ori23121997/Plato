// Single source of the RaccoonReps badge logo, shared by <RaccoonLogo> and scripts/render-icons.mjs.
// Self-contained (no imports) so Node can load it directly for icon rendering.

const c = {
  lime: '#C6F432',
  disc: '#1D1F24',
  fur: '#B9BDC6',
  furDark: '#5A5F6B',
  mask: '#0B0C0E',
  white: '#F2F3F5',
};

const head =
  'M26 66 C26 46 41 36 60 36 C79 36 94 46 94 66 L102 73 L91 75 C85 86 73 91 60 91 C47 91 35 86 29 75 L18 73 Z';
const bandit =
  'M28 61 C34 50 49 51 55 59 L60 63 L65 59 C71 51 86 50 92 61 C88 71 75 73 67 68 L60 66 L53 68 C45 73 32 71 28 61 Z';

/** Badge: lime ring, dark disc, raccoon head with a lime sweatband, lime dumbbell underneath. */
export function raccoonLogoSvg({ mono = false }: { mono?: boolean } = {}): string {
  if (mono) {
    // Single-color silhouette for Android's themed (monochrome) icon: shapes are holes, not colors.
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs><mask id="m">
    <rect width="120" height="120" fill="#fff"/>
    <circle cx="60" cy="60" r="51" fill="#000"/>
    <path d="M28 54 C24 36 30 24 39 24 C47 24 54 32 57 41 Z M92 54 C96 36 90 24 81 24 C73 24 66 32 63 41 Z" fill="#fff"/>
    <path d="${head}" fill="#fff"/>
    <path d="${bandit}" fill="#000"/>
    <circle cx="44" cy="61" r="2.6" fill="#fff"/><circle cx="76" cy="61" r="2.6" fill="#fff"/>
    <ellipse cx="60" cy="74" rx="4.5" ry="3.2" fill="#000"/>
    <rect x="44" y="97" width="32" height="4" rx="2" fill="#fff"/>
    <rect x="38" y="94" width="6" height="10" rx="1.5" fill="#fff"/><rect x="76" y="94" width="6" height="10" rx="1.5" fill="#fff"/>
  </mask></defs>
  <circle cx="60" cy="60" r="57" fill="#fff" mask="url(#m)"/>
</svg>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <circle cx="60" cy="60" r="57" fill="${c.lime}"/>
  <circle cx="60" cy="60" r="51" fill="${c.disc}"/>
  <path d="M28 54 C24 36 30 24 39 24 C47 24 54 32 57 41 Z" fill="${c.furDark}"/>
  <path d="M92 54 C96 36 90 24 81 24 C73 24 66 32 63 41 Z" fill="${c.furDark}"/>
  <path d="M34 47 C32 37 35 30 40 30 C45 30 49 35 51 40 Z" fill="${c.fur}"/>
  <path d="M86 47 C88 37 85 30 80 30 C75 30 71 35 69 40 Z" fill="${c.fur}"/>
  <path d="${head}" fill="${c.fur}" stroke="${c.fur}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M33 47 C44 40 76 40 87 47 L85 53 C75 47 45 47 35 53 Z" fill="${c.lime}"/>
  <path d="M60 50 L55 59 L65 59 Z" fill="${c.furDark}"/>
  <path d="${bandit}" fill="${c.mask}"/>
  <circle cx="44" cy="61" r="5.5" fill="${c.white}"/><circle cx="76" cy="61" r="5.5" fill="${c.white}"/>
  <circle cx="45" cy="61.5" r="3" fill="${c.mask}"/><circle cx="75" cy="61.5" r="3" fill="${c.mask}"/>
  <circle cx="46" cy="60" r="1.1" fill="${c.lime}"/><circle cx="76" cy="60" r="1.1" fill="${c.lime}"/>
  <ellipse cx="60" cy="79" rx="13" ry="9" fill="${c.white}"/>
  <ellipse cx="60" cy="74" rx="4.5" ry="3.2" fill="${c.mask}"/>
  <path d="M60 77 Q60 83 55 84 M60 77 Q60 83 65 84" stroke="${c.mask}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <rect x="44" y="97" width="32" height="4" rx="2" fill="${c.white}"/>
  <rect x="38" y="94" width="6" height="10" rx="1.5" fill="${c.lime}"/>
  <rect x="76" y="94" width="6" height="10" rx="1.5" fill="${c.lime}"/>
  <rect x="34.5" y="96" width="3.5" height="6" rx="1" fill="${c.lime}"/>
  <rect x="82" y="96" width="3.5" height="6" rx="1" fill="${c.lime}"/>
</svg>`;
}
