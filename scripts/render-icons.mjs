// Renders the app icons/splash from the shared logo SVG (100x100 viewBox). Run: npm run icons (Node 23.6+ for .ts import).
import { Buffer } from 'node:buffer';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';

import { raccoonLogoSvg } from '../src/components/raccoonLogoSvg.ts';

const out = (f) => path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'images', f);
const BG = '#101216';
const logo = Buffer.from(raccoonLogoSvg());
const mono = Buffer.from(raccoonLogoSvg({ mono: true }));

const badge = (svg, size) => sharp(svg, { density: 72 * (size / 100) * 1.5 }).resize(size, size).png().toBuffer();

/** Badge centered on a square canvas, `scale` = badge size / canvas size. */
async function composed(svg, size, scale, background) {
  const inner = Math.round(size * scale);
  return sharp({ create: { width: size, height: size, channels: 4, background } })
    .composite([{ input: await badge(svg, inner), gravity: 'center' }])
    .png();
}

const transparent = { r: 0, g: 0, b: 0, alpha: 0 };

// iOS: opaque, no rounded corners (the OS masks it)
await (await composed(logo, 1024, 1, BG)).flatten({ background: BG }).toFile(out('icon.png'));
await (await composed(logo, 1024, 1, transparent)).toFile(out('splash-icon.png'));
await (await composed(logo, 48, 1, transparent)).toFile(out('favicon.png'));
// Android adaptive: keep the badge inside the ~66% safe zone
await (await composed(logo, 1024, 0.62, transparent)).toFile(out('android-icon-foreground.png'));
await sharp({ create: { width: 1024, height: 1024, channels: 4, background: BG } }).png().toFile(out('android-icon-background.png'));
await (await composed(mono, 1024, 0.62, transparent)).toFile(out('android-icon-monochrome.png'));

console.log('icons written to assets/images');
