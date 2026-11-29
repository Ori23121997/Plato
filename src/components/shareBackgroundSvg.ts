// Backgrounds for the shared workout image: flat drawings in the logo's style (plate colors on rubber
// black), kept to the edges so the text in the middle stays readable. Self-contained (no imports), so
// tests can load it. Drawn at any size: 360×640 (story) or 360×360 (square).

export const SHARE_BACKGROUNDS = ['glow', 'plates', 'barbell', 'stripes', 'plain'] as const;
export type ShareBackground = (typeof SHARE_BACKGROUNDS)[number];

const plate = { green: '#2FA84F', yellow: '#F2C230', blue: '#2F6BF0', red: '#E63B2E' };
const black = '#101216';
const surface = '#1A1D23';
const steel = '#C9CCD3';

const drawings: Record<ShareBackground, (w: number, h: number, id: string) => string> = {
  // a blue light from the top, a little red from the bottom corner
  glow: (w, h, id) => `<defs>
<radialGradient id="${id}a" cx="70%" cy="0%" r="90%"><stop offset="0" stop-color="${plate.blue}" stop-opacity="0.55"/><stop offset="1" stop-color="${plate.blue}" stop-opacity="0"/></radialGradient>
<radialGradient id="${id}b" cx="0%" cy="100%" r="70%"><stop offset="0" stop-color="${plate.red}" stop-opacity="0.35"/><stop offset="1" stop-color="${plate.red}" stop-opacity="0"/></radialGradient>
</defs><rect width="${w}" height="${h}" fill="${black}"/><rect width="${w}" height="${h}" fill="url(#${id}a)"/><rect width="${w}" height="${h}" fill="url(#${id}b)"/>`,

  // weight plates seen from the side, outlined, half off the edges
  plates: (w, h) => {
    const ring = (cx: number, cy: number, r: number, c: string) =>
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c}" stroke-width="${r * 0.16}" stroke-opacity="0.55"/>
<circle cx="${cx}" cy="${cy}" r="${r * 0.62}" fill="none" stroke="${c}" stroke-width="2" stroke-opacity="0.35"/>
<circle cx="${cx}" cy="${cy}" r="${r * 0.14}" fill="${c}" fill-opacity="0.45"/>`;
    return `<rect width="${w}" height="${h}" fill="${black}"/>${ring(w * 0.95, h * 0.06, w * 0.42, plate.blue)}${ring(w * 0.02, h * 0.98, w * 0.38, plate.yellow)}${ring(w * 0.12, h * 0.02, w * 0.16, plate.green)}${ring(w * 1.02, h * 0.9, w * 0.2, plate.red)}`;
  },

  // a loaded bar across the top, plates growing toward the middle like on a real bar
  barbell: (w, h, id) => {
    const y = Math.min(h * 0.16, 90);
    const side = (x: number, dir: 1 | -1) =>
      (
        [
          [0, 16, 110, plate.red],
          [18, 15, 92, plate.blue],
          [35, 14, 72, plate.yellow],
          [51, 12, 54, plate.green],
        ] as const
      )
        .map(([dx, pw, ph, c]) => {
          const px = dir === 1 ? x + dx : x - dx - pw;
          return `<rect x="${px}" y="${y - ph / 2}" width="${pw}" height="${ph}" rx="4" fill="${c}" fill-opacity="0.8"/>`;
        })
        .join('');
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${surface}"/><stop offset="1" stop-color="${black}"/></linearGradient></defs>
<rect width="${w}" height="${h}" fill="url(#${id})"/>
<rect x="-10" y="${y - 5}" width="${w + 20}" height="10" rx="5" fill="${steel}" fill-opacity="0.8"/>${side(w * 0.78, 1)}${side(w * 0.22, -1)}`;
  },

  // plate-colored stripes along the top and bottom edges, clear of the text
  stripes: (w, h) => {
    const colors = [plate.red, plate.blue, plate.yellow, plate.green];
    const band = Math.min(h * 0.012, 6);
    const top = colors.map((c, i) => `<rect x="0" y="${i * band}" width="${w}" height="${band}" fill="${c}"/>`).join('');
    const bottom = [...colors].reverse().map((c, i) => `<rect x="0" y="${h - (i + 1) * band}" width="${w}" height="${band}" fill="${c}"/>`).join('');
    return `<rect width="${w}" height="${h}" fill="${black}"/>${top}${bottom}`;
  },

  // rubber black, a little lighter at the top
  plain: (w, h, id) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#242830"/><stop offset="1" stop-color="${black}"/></linearGradient></defs>
<rect width="${w}" height="${h}" fill="url(#${id})"/>`,
};

/** The background as an SVG string. Unknown names fall back to `glow`. */
export function shareBackgroundSvg(name: string, width: number, height: number): string {
  const bg: ShareBackground = (SHARE_BACKGROUNDS as readonly string[]).includes(name) ? (name as ShareBackground) : 'glow';
  const id = `share-${bg}-${width}x${height}-`; // inline SVGs on one web page share ids
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid slice">
${drawings[bg](width, height, id)}
</svg>`;
}
