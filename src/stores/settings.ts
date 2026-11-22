import AsyncStorage from '@react-native-async-storage/async-storage';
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
  /** Set right after sign-up: the weight / height / level questions still need to be shown. */
  onboardingPending: boolean;
  setWeekStart: (d: WeekDay) => void;
  setKeepAwake: (v: boolean) => void;
  setUnits: (u: Units) => void;
  setOnboardingPending: (v: boolean) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      weekStart: 0,
      keepAwake: false,
      units: 'metric',
      onboardingPending: false,
      setWeekStart: (weekStart) => set({ weekStart }),
      setKeepAwake: (keepAwake) => set({ keepAwake }),
      setUnits: (units) => set({ units }),
      setOnboardingPending: (onboardingPending) => set({ onboardingPending }),
    }),
    { name: 'settings', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
