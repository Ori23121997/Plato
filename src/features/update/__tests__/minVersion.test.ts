import { compareVersions } from '../minVersion';

describe('compareVersions', () => {
  it('compares number by number, not as text', () => {
    expect(compareVersions('1.2.10', '1.2.9')).toBe(1);
    expect(compareVersions('1.9.0', '1.10.0')).toBe(-1);
  });
  it('treats missing parts as 0', () => {
    expect(compareVersions('1.2', '1.2.0')).toBe(0);
    expect(compareVersions('2', '1.99.99')).toBe(1);
  });
  it('ignores junk instead of throwing', () => {
    expect(compareVersions('1.x.3', '1.0.3')).toBe(0);
  });
});
