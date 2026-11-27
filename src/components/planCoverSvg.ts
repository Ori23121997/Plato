// Cover pictures for the ready-made plans: flat drawings in the logo's style (plate colors on rubber black).
// Self-contained (no imports), so tests can load it. `cover` comes from plan_templates.cover.

export const COVERS = ['barbell', 'dumbbell', 'kettlebell', 'machine', 'run'] as const;
export type Cover = (typeof COVERS)[number];

const plate = { green: '#2FA84F', yellow: '#F2C230', blue: '#2F6BF0', red: '#E63B2E' };
const steel = '#C9CCD3';
const iron = '#4A505B';
const ironDark = '#353A43';

const drawings: Record<Cover, (accent: string) => string> = {
  // a loaded barbell, plates growing toward the middle like on a real bar
  barbell: () => {
    const side = (x: number, dir: 1 | -1) =>
      [
        [0, 14, 84, plate.red],
        [16, 13, 68, plate.blue],
        [31, 12, 52, plate.yellow],
        [45, 10, 38, plate.green],
      ]
        .map(([dx, w, h, c]) => {
          const px = dir === 1 ? x + (dx as number) : x - (dx as number) - (w as number);
          return `<rect x="${px}" y="${70 - (h as number) / 2}" width="${w}" height="${h}" rx="3" fill="${c}"/>`;
        })
        .join('');
    return `<rect x="24" y="66" width="292" height="8" rx="4" fill="${steel}"/>${side(222, 1)}${side(118, -1)}
<rect x="60" y="61" width="6" height="18" rx="2" fill="${steel}"/><rect x="274" y="61" width="6" height="18" rx="2" fill="${steel}"/>`;
  },
  // a pair of dumbbells, one lying behind the other
  dumbbell: (a) => {
    const bell = (cx: number, cy: number, s: number, head: string) =>
      `<g transform="translate(${cx} ${cy}) scale(${s})">
<rect x="-42" y="-5" width="84" height="10" rx="5" fill="${steel}"/>
<rect x="-70" y="-28" width="26" height="56" rx="7" fill="${head}"/><rect x="44" y="-28" width="26" height="56" rx="7" fill="${head}"/>
<rect x="-80" y="-18" width="12" height="36" rx="5" fill="${head}"/><rect x="68" y="-18" width="12" height="36" rx="5" fill="${head}"/>
<rect x="-62" y="-4" width="10" height="8" rx="2" fill="${a}"/><rect x="52" y="-4" width="10" height="8" rx="2" fill="${a}"/></g>`;
    return bell(196, 52, 0.75, ironDark) + bell(160, 86, 1, iron);
  },
  // a kettlebell with a weight label in the plan's color
  kettlebell: (a) => `<path d="M144 70 V54 C144 22 196 22 196 54 V70" fill="none" stroke="${iron}" stroke-width="12" stroke-linecap="round"/>
<ellipse cx="170" cy="86" rx="44" ry="40" fill="${iron}"/>
<rect x="128" y="112" width="84" height="12" rx="6" fill="${ironDark}"/>
<rect x="152" y="78" width="36" height="16" rx="8" fill="${a}"/>`,
  // a cable machine's weight stack, with the pinned plate in the plan's color
  machine: (a) => {
    const plates = Array.from({ length: 6 }, (_, i) => {
      const y = 62 + i * 10;
      return `<rect x="138" y="${y}" width="64" height="8" rx="2" fill="${i === 1 ? a : iron}"/>`;
    }).join('');
    return `<rect x="124" y="14" width="8" height="114" rx="3" fill="${steel}"/><rect x="208" y="14" width="8" height="114" rx="3" fill="${steel}"/>
<rect x="124" y="14" width="92" height="8" rx="3" fill="${steel}"/>
<rect x="168" y="22" width="4" height="20" fill="${steel}"/>
<rect x="138" y="42" width="64" height="8" rx="2" fill="${iron}"/>${plates}
<circle cx="208" cy="76" r="5" fill="${steel}"/>`;
  },
  // a running track, the middle lane dashed in the plan's color, with a runner's dot
  run: (a) => `<ellipse cx="170" cy="74" rx="150" ry="46" fill="none" stroke="${iron}" stroke-width="8"/>
<ellipse cx="170" cy="74" rx="126" ry="34" fill="none" stroke="${a}" stroke-width="5" stroke-dasharray="14 10"/>
<ellipse cx="170" cy="74" rx="102" ry="22" fill="none" stroke="${iron}" stroke-width="8"/>
<circle cx="88" cy="46" r="9" fill="${steel}"/>`,
};

/** Plan color by its main purpose: muscle = blue, strength = red, cut = green. */
export function coverAccent(goal: string | undefined): string {
  return goal === 'strength' ? plate.red : goal === 'cut' ? plate.green : plate.blue;
}

/** 340×140 cover. Unknown covers fall back to the barbell. Dots at the bottom show training days per week. */
export function planCoverSvg({ cover, goal, daysPerWeek }: { cover: string | null; goal?: string; daysPerWeek: number }): string {
  const a = coverAccent(goal);
  const glow = `glow-${a.slice(1)}`; // per color: inline SVGs on one web page share ids
  const draw = drawings[(COVERS as readonly string[]).includes(cover ?? '') ? (cover as Cover) : 'barbell'];
  const days = Array.from(
    { length: 7 },
    (_, i) => `<rect x="${16 + i * 13}" y="124" width="9" height="6" rx="3" fill="${i < daysPerWeek ? a : ironDark}"/>`,
  ).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 140" preserveAspectRatio="xMidYMid slice">
<defs><radialGradient id="${glow}" cx="50%" cy="55%" r="65%"><stop offset="0" stop-color="${a}" stop-opacity="0.38"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient></defs>
<rect width="340" height="140" fill="#1A1D23"/><rect width="340" height="140" fill="url(#${glow})"/>
${draw(a)}
${days}
</svg>`;
}
