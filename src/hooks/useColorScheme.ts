import { useColorScheme as useNativeColorScheme } from 'react-native';
import { useSettingsStore } from '../store/settingsStore';

export type ColorSchemeName = 'light' | 'dark';

/**
 * Custom hook to get the current effective color scheme.
 * It respects the user's preference (light/dark) from the settings store,
 * falling back to the system preference if 'system' is selected.
 */
export function useColorScheme(): ColorSchemeName {
  const theme = useSettingsStore((state) => state.theme);
  const systemColorScheme = useNativeColorScheme();

  if (theme === 'system') {
    return systemColorScheme === 'dark' ? 'dark' : 'light';
  }

  return theme;
}