import AsyncStorage from '@react-native-async-storage/async-storage';
import { Anime, AppSettings } from '../types';

const STORAGE_KEYS = {
  ANIMES: '@anime_library_animes',
  SETTINGS: '@anime_library_settings',
};

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  isRTL: true, // Default to true as per project description for Arabic support
  autoPlayNext: true,
  defaultPlaybackSpeed: 1.0,
};

export const storageService = {
  /**
   * Save the entire anime collection to local storage.
   */
  saveAnimes: async (animes: Anime[]): Promise<void> => {
    try {
      const jsonValue = JSON.stringify(animes);
      await AsyncStorage.setItem(STORAGE_KEYS.ANIMES, jsonValue);
    } catch (e) {
      console.error('Failed to save animes:', e);
      throw e;
    }
  },

  /**
   * Retrieve the anime collection from local storage.
   */
  getAnimes: async (): Promise<Anime[]> => {
    try {
      const jsonValue = await AsyncStorage.getItem(STORAGE_KEYS.ANIMES);
      return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (e) {
      console.error('Failed to load animes:', e);
      return [];
    }
  },

  /**
   * Save application settings.
   */
  saveSettings: async (settings: AppSettings): Promise<void> => {
    try {
      const jsonValue = JSON.stringify(settings);
      await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, jsonValue);
    } catch (e) {
      console.error('Failed to save settings:', e);
      throw e;
    }
  },

  /**
   * Retrieve application settings.
   */
  getSettings: async (): Promise<AppSettings> => {
    try {
      const jsonValue = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (jsonValue != null) {
        // Merge with defaults in case new settings were added in an update
        return { ...DEFAULT_SETTINGS, ...JSON.parse(jsonValue) };
      }
      return DEFAULT_SETTINGS;
    } catch (e) {
      console.error('Failed to load settings:', e);
      return DEFAULT_SETTINGS;
    }
  },

  /**
   * Clear all app data (useful for debugging or reset).
   */
  clearAll: async (): Promise<void> => {
    try {
      await AsyncStorage.multiRemove([STORAGE_KEYS.ANIMES, STORAGE_KEYS.SETTINGS]);
    } catch (e) {
      console.error('Failed to clear storage:', e);
    }
  },
};
