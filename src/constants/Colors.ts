export const Colors = {
  light: {
    text: '#000000',
    textSecondary: '#3C3C4399', // iOS secondary label color
    background: '#F2F2F7', // iOS system grouped background
    card: '#FFFFFF',
    border: '#C6C6C8',
    tint: '#007AFF',
    tabIconDefault: '#999999',
    tabIconSelected: '#007AFF',
    separator: '#3C3C434D',
    error: '#FF3B30',
    success: '#34C759',
    warning: '#FFCC00',
    modalBackground: '#FFFFFF',
    placeholder: '#E5E5EA',
  },
  dark: {
    text: '#FFFFFF',
    textSecondary: '#EBEBF599',
    background: '#000000',
    card: '#1C1C1E',
    border: '#38383A',
    tint: '#0A84FF',
    tabIconDefault: '#8E8E93',
    tabIconSelected: '#0A84FF',
    separator: '#545458A6',
    error: '#FF453A',
    success: '#32D74B',
    warning: '#FFD60A',
    modalBackground: '#1C1C1E',
    placeholder: '#2C2C2E',
  },
  shared: {
    primary: '#5E5CE6',
    white: '#FFFFFF',
    black: '#000000',
    transparent: 'transparent',
    overlay: 'rgba(0, 0, 0, 0.5)',
    player: {
      controlBg: 'rgba(28, 28, 30, 0.7)',
      progressBarPlayed: '#FFFFFF',
      progressBarBuffered: 'rgba(255, 255, 255, 0.5)',
      progressBarBackground: 'rgba(255, 255, 255, 0.2)',
    }
  }
};

export type ColorScheme = keyof typeof Colors;
