import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** Weight unit: metric = kg, imperial = lb. Data is always stored in kg / cm. */
export type Units = 'metric' | 'imperial';

/** Unit for height and body measurements. */
export type LengthUnit = 'cm' | 'in';

/** Unit for cardio distance. */
export type DistanceUnit = 'km' | 'mi';

/** Device preferences (not synced). */
interface SettingsState {
  keepAwake: boolean;
  units: Units;
  lengthUnit: LengthUnit;
  distanceUnit: DistanceUnit;
  /**
   * Set right after sign-up to that account (lower-case email, or user id when the provider gives no email):
   * its weight / height / level questions still need to be shown. Kept per account, so signing into a
   * different account on this phone doesn't show them.
   */
  onboardingFor: string | null;
  setKeepAwake: (v: boolean) => void;
  setUnits: (u: Units) => void;
  setLengthUnit: (u: LengthUnit) => void;
  setDistanceUnit: (u: DistanceUnit) => void;
  setOnboardingFor: (key: string | null) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      keepAwake: false,
      units: 'metric',
      lengthUnit: 'cm',
      distanceUnit: 'km',
      onboardingFor: null,
      setKeepAwake: (keepAwake) => set({ keepAwake }),
      setUnits: (units) => set({ units }),
      setLengthUnit: (lengthUnit) => set({ lengthUnit }),
      setDistanceUnit: (distanceUnit) => set({ distanceUnit }),
      setOnboardingFor: (onboardingFor) => set({ onboardingFor }),
    }),
    { name: 'settings', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

/** True once the saved preferences have been read from the phone (they load asynchronously at startup). */
export function useSettingsHydrated() {
  return useSyncExternalStore(
    (onChange) => useSettings.persist.onFinishHydration(onChange),
    () => useSettings.persist.hasHydrated(),
  );
}
