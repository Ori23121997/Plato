import { displayLength, displayWeight, toCm, toKg } from '../units';

test('weights round-trip through pounds without drifting', () => {
  expect(displayWeight(100, 'metric')).toBe(100);
  expect(displayWeight(100, 'imperial')).toBe(220.5);
  expect(displayWeight(toKg(135, 'imperial'), 'imperial')).toBe(135);
  expect(displayWeight(toKg(180, 'imperial'), 'imperial')).toBe(180);
  expect(toKg(80, 'metric')).toBe(80);
});

test('heights in cm or inches', () => {
  expect(displayLength(178, 'cm')).toBe(178);
  expect(displayLength(177.6, 'cm')).toBe(178);
  expect(displayLength(178, 'in')).toBe(70.1);
  expect(toCm(70, 'in')).toBe(177.8);
  expect(displayLength(toCm(70, 'in'), 'in')).toBe(70);
  expect(toCm(178, 'cm')).toBe(178);
});
