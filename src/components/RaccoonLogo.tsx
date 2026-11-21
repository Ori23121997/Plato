import { SvgXml } from 'react-native-svg';

import { raccoonLogoSvg } from './raccoonLogoSvg';

const xml = raccoonLogoSvg();

/** Athletic badge: raccoon with a lime sweatband and dumbbell inside a lime ring. */
export function RaccoonLogo({ size = 120 }: { size?: number }) {
  return <SvgXml xml={xml} width={size} height={size} />;
}
