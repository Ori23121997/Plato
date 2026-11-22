import { SvgXml } from 'react-native-svg';

import { platoLogoSvg } from './platoLogoSvg';

const xml = platoLogoSvg();

/** Plato logo: the loaded bar (barbell with 10/15/20/25 kg plates). */
export function PlatoLogo({ size = 120 }: { size?: number }) {
  return <SvgXml xml={xml} width={size} height={size} />;
}
