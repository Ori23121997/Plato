import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** 0 = Sunday … 6 = Saturday (same as Date.getDay()). */
export type WeekDay = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Device preferences (not synced). */
interface SettingsState {
  weekStart: WeekDay;
  keepAwake: boolean;
  setWeekStart: (d: WeekDay) => void;
  setKeepAwake: (v: boolean) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      weekStart: 0,
      keepAwake: false,
      setWeekStart: (weekStart) => set({ weekStart }),
      setKeepAwake: (keepAwake) => set({ keepAwake }),
    }),
    { name: 'settings', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
