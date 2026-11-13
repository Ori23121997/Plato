// RaccoonReps theme — raccoon colors: black primary, white background, grays in between.
export const colors = {
  black: '#0A0A0A',
  white: '#FFFFFF',
  bg: '#FFFFFF',
  surface: '#F5F5F5',
  border: '#E3E3E3',
  gray: '#8A8A8A',
  grayDark: '#3D3D3D',
  text: '#0A0A0A',
  textMuted: '#6B6B6B',
  danger: '#D93025',
  success: '#1E8E3E',
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 8, md: 12, lg: 18, pill: 999 } as const;

export const font = {
  title: { fontSize: 28, fontWeight: '800' as const },
  h2: { fontSize: 20, fontWeight: '700' as const },
  body: { fontSize: 16, fontWeight: '400' as const },
  bodyBold: { fontSize: 16, fontWeight: '700' as const },
  small: { fontSize: 13, fontWeight: '400' as const },
};
