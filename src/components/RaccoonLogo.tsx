import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import { colors } from '../theme';

/** Simple geometric raccoon face: white face, black mask and ears. */
export function RaccoonLogo({ size = 120 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      {/* ears */}
      <Path d="M22 44 L30 10 L52 32 Z" fill={colors.black} />
      <Path d="M98 44 L90 10 L68 32 Z" fill={colors.black} />
      <Path d="M30 36 L33 20 L44 31 Z" fill={colors.white} />
      <Path d="M90 36 L87 20 L76 31 Z" fill={colors.white} />
      {/* head */}
      <Ellipse cx="60" cy="66" rx="46" ry="40" fill={colors.white} stroke={colors.black} strokeWidth="5" />
      {/* forehead stripe */}
      <Path d="M60 28 L54 50 L66 50 Z" fill={colors.black} />
      {/* mask */}
      <Path
        d="M16 62 C24 46 44 48 56 60 L60 64 L64 60 C76 48 96 46 104 62 C96 78 78 78 64 72 L60 70 L56 72 C42 78 24 78 16 62 Z"
        fill={colors.black}
      />
      {/* eyes */}
      <Circle cx="40" cy="62" r="7" fill={colors.white} />
      <Circle cx="80" cy="62" r="7" fill={colors.white} />
      <Circle cx="41" cy="62" r="3.5" fill={colors.black} />
      <Circle cx="79" cy="62" r="3.5" fill={colors.black} />
      {/* nose + mouth */}
      <Ellipse cx="60" cy="86" rx="7" ry="5" fill={colors.black} />
      <Path d="M60 91 Q60 97 53 98 M60 91 Q60 97 67 98" stroke={colors.black} strokeWidth="3" fill="none" strokeLinecap="round" />
    </Svg>
  );
}
