// Plato theme: rubber-black surfaces with the kilogram plate colors, each with one job.
// Use semantic tokens (what the color is *for*), never raw hex in screens.
export const colors = {
  bg: '#101216', // rubber black
  surface: '#1A1D23', // cards, list groups, tab bar
  surfaceRaised: '#242830', // inputs, pressed rows, stepper buttons
  border: '#30343C',
  text: '#F2F4F7', // plate white (5 kg)
  textMuted: '#8D94A0', // steel gray
  placeholder: '#7A818D',
  primary: '#2F6BF0', // plate blue (20 kg): fills — buttons, chips, switches, bars
  onPrimary: '#FFFFFF', // text/icons on primary fills
  primaryText: '#6A9CFF', // blue for text, icons and lines on dark (primary is too dark for that)
  primarySoft: 'rgba(47,107,240,0.18)',
  success: '#34C77B', // plate green (10 kg): completed sets
  onSuccess: '#101216',
  record: '#FFC934', // plate yellow (15 kg): personal records, highlights
  danger: '#FF5A4E', // plate red (25 kg): delete and warnings only
  onDanger: '#101216',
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
