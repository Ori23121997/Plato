import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** 0 = Sunday … 6 = Saturday (same as Date.getDay()). */
export type WeekDay = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** metric = kg + cm, imperial = lb + feet/inches. Data is always stored in kg / cm. */
export type Units = 'metric' | 'imperial';

/** Device preferences (not synced). */
interface SettingsState {
  weekStart: WeekDay;
  keepAwake: boolean;
  units: Units;
  /**
   * Set right after sign-up to that account (lower-case email, or user id when the provider gives no email):
   * its weight / height / level questions still need to be shown. Kept per account, so signing into a
   * different account on this phone doesn't show them.
   */
  onboardingFor: string | null;
  setWeekStart: (d: WeekDay) => void;
  setKeepAwake: (v: boolean) => void;
  setUnits: (u: Units) => void;
  setOnboardingFor: (key: string | null) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      weekStart: 0,
      keepAwake: false,
      units: 'metric',
      onboardingFor: null,
      setWeekStart: (weekStart) => set({ weekStart }),
      setKeepAwake: (keepAwake) => set({ keepAwake }),
      setUnits: (units) => set({ units }),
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
