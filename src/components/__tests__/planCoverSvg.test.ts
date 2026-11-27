// SvgXml silently draws nothing (and breaks its hooks on web) when its parser rejects the XML,
// so check that every cover picture parses, for every purpose color.
import { parse } from 'react-native-svg';

import { COVERS, planCoverSvg } from '../planCoverSvg';

test.each(COVERS)('the %s cover parses', (cover) => {
  for (const goal of ['muscle', 'cut', 'strength', undefined])
    expect(() => parse(planCoverSvg({ cover, goal, daysPerWeek: 4 }))).not.toThrow();
});

test('an unknown cover falls back to a picture instead of nothing', () => {
  expect(planCoverSvg({ cover: 'nope', daysPerWeek: 3 })).toEqual(planCoverSvg({ cover: 'barbell', daysPerWeek: 3 }));
});
