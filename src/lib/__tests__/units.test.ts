import { displayDistance, displayLength, displayWeight, formatClock, pace, toCm, toKg, toMeters } from '../units';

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

test('distance converts between km and miles', () => {
  expect(displayDistance(5000, 'km')).toBe(5);
  expect(displayDistance(5000, 'mi')).toBe(3.11);
  expect(toMeters(1, 'mi')).toBe(1609.3);
  expect(toMeters(2.5, 'km')).toBe(2500);
});

test('clock and pace formatting', () => {
  expect(formatClock(65)).toBe('1:05');
  expect(formatClock(3750)).toBe('1:02:30');
  expect(pace(1650, 5000, 'km')).toBe('5:30');
  expect(pace(1650, null, 'km')).toBeNull();
});
