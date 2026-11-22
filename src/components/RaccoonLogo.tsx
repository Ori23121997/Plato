import { SvgXml } from 'react-native-svg';

import { raccoonLogoSvg } from './raccoonLogoSvg';

const xml = raccoonLogoSvg();

/** Plato logo: the loaded bar (barbell with 10/15/20/25 kg plates). Name kept from the old raccoon logo. */
export function RaccoonLogo({ size = 120 }: { size?: number }) {
  return <SvgXml xml={xml} width={size} height={size} />;
}
