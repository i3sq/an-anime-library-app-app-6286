import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppSettings, ThemeMode } from '../types';

interface SettingsState extends AppSettings {
  // Actions
  setTheme: (mode: ThemeMode) => void;
  setRTL: (isRTL: boolean) => void;
  toggleAutoPlayNext: () => void;
  setDefaultPlaybackSpeed: (speed: number) => void;
  resetSettings: () => void;
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  isRTL: true, // Default to true for Arabic description
  autoPlayNext: true,
  defaultPlaybackSpeed: 1.0,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,

      setTheme: (mode: ThemeMode) => set({ theme: mode }),
      
      setRTL: (isRTL: boolean) => set({ isRTL }),
      
      toggleAutoPlayNext: () => 
        set((state) => ({ autoPlayNext: !state.autoPlayNext })),
      
      setDefaultPlaybackSpeed: (speed: number) => 
        set({ defaultPlaybackSpeed: speed }),

      resetSettings: () => set(DEFAULT_SETTINGS),
    }),
    {
      name: 'anime-library-settings',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);