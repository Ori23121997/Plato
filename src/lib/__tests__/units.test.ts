import { displayWeight, feetInchesToCm, formatHeight, parseFeetInches, toKg } from '../units';

test('weights round-trip through pounds without drifting', () => {
  expect(displayWeight(100, 'metric')).toBe(100);
  expect(displayWeight(100, 'imperial')).toBe(220.5);
  expect(displayWeight(toKg(135, 'imperial'), 'imperial')).toBe(135);
  expect(toKg(80, 'metric')).toBe(80);
});

test('heights in feet and inches', () => {
  expect(formatHeight(178, 'metric')).toBe('178');
  expect(formatHeight(178, 'imperial')).toBe(`5'10"`);
  expect(feetInchesToCm(6, 0)).toBe(182.9);
  expect(parseFeetInches(`5'10"`)).toBe(177.8);
  expect(parseFeetInches('5 10')).toBe(177.8);
  expect(parseFeetInches('6')).toBe(182.9);
  expect(parseFeetInches('5 13')).toBeNull();
  expect(parseFeetInches('abc')).toBeNull();
});
