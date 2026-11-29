// SvgXml silently draws nothing when its parser rejects the XML, so check every share background
// parses in both shapes.
import { parse } from 'react-native-svg';

import { SHARE_BACKGROUNDS, shareBackgroundSvg } from '../shareBackgroundSvg';

test.each(SHARE_BACKGROUNDS)('the %s background parses as a story and as a square', (bg) => {
  expect(() => parse(shareBackgroundSvg(bg, 360, 640))).not.toThrow();
  expect(() => parse(shareBackgroundSvg(bg, 360, 360))).not.toThrow();
});

test('an unknown background falls back to a picture instead of nothing', () => {
  expect(shareBackgroundSvg('nope', 360, 360)).toEqual(shareBackgroundSvg('glow', 360, 360));
});
