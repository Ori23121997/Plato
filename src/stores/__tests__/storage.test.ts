import AsyncStorage from '@react-native-async-storage/async-storage';

import { persistStorage } from '../storage';

jest.mock('@react-native-async-storage/async-storage', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const state = { state: { workouts: ['w1'] }, version: 1 };

beforeEach(() => AsyncStorage.clear());

test('moves data saved under the old key to the new key', async () => {
  await AsyncStorage.setItem('raccoonreps-data', JSON.stringify(state));

  expect(await persistStorage('raccoonreps-data')!.getItem('plato-data')).toEqual(state);
  expect(await AsyncStorage.getItem('plato-data')).toBe(JSON.stringify(state));
  expect(await AsyncStorage.getItem('raccoonreps-data')).toBeNull();
});

test('prefers the new key and leaves the old one alone', async () => {
  await AsyncStorage.setItem('plato-data', JSON.stringify(state));
  await AsyncStorage.setItem('raccoonreps-data', JSON.stringify({ state: {}, version: 1 }));

  expect(await persistStorage('raccoonreps-data')!.getItem('plato-data')).toEqual(state);
  expect(await AsyncStorage.getItem('raccoonreps-data')).not.toBeNull();
});

test('returns null on a fresh install', async () => {
  expect(await persistStorage('raccoonreps-data')!.getItem('plato-data')).toBeNull();
});
