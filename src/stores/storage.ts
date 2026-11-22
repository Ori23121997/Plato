import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage, StateStorage } from 'zustand/middleware';

/**
 * AsyncStorage for a persisted store, with a one-time move from the store's old key.
 * The stores were saved as `raccoonreps-*` before the rename to Plato; reading the new key
 * falls back to the old one, copies it over and removes it, so nobody loses local data.
 */
export function persistStorage(legacyKey?: string) {
  const storage: StateStorage = {
    getItem: async (key) => {
      const value = await AsyncStorage.getItem(key);
      if (value != null || !legacyKey) return value;
      const legacy = await AsyncStorage.getItem(legacyKey);
      if (legacy != null) {
        await AsyncStorage.setItem(key, legacy);
        await AsyncStorage.removeItem(legacyKey);
      }
      return legacy;
    },
    setItem: (key, value) => AsyncStorage.setItem(key, value),
    removeItem: (key) => AsyncStorage.removeItem(key),
  };
  return createJSONStorage(() => storage);
}
