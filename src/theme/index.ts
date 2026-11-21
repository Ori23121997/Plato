// RaccoonReps theme: dark charcoal surfaces with a neon-lime accent.
// Use semantic tokens (what the color is *for*), never raw hex in screens.
export const colors = {
  bg: '#121316',
  surface: '#1D1F24', // cards, list groups, tab bar
  surfaceRaised: '#272A31', // inputs, pressed rows, stepper buttons
  border: '#33363E',
  text: '#F2F3F5',
  textMuted: '#8E929C',
  placeholder: '#6B6F79',
  primary: '#C6F432', // lime
  onPrimary: '#121316', // text/icons on lime
  primarySoft: 'rgba(198,244,50,0.14)',
  danger: '#FF5C5C',
  success: '#3DDC84',
  shadow: '#000000',
} as const; // logo colors live in src/components/raccoonLogoSvg.ts

/** iOS "Larger Text" can grow text at most this much, so layouts can't blow past the screen. */
export const MAX_FONT_SCALE = 1.3;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 10, md: 14, lg: 20, pill: 999 } as const;

export const font = {
  display: { fontSize: 40, fontWeight: '900' as const, fontVariant: ['tabular-nums' as const] },
  title: { fontSize: 28, fontWeight: '800' as const },
  h2: { fontSize: 20, fontWeight: '700' as const },
  body: { fontSize: 16, fontWeight: '400' as const },
  bodyBold: { fontSize: 16, fontWeight: '700' as const },
  small: { fontSize: 13, fontWeight: '400' as const },
};
