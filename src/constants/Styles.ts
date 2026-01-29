import { Dimensions, Platform, StyleSheet } from 'react-native';

const { width, height } = Dimensions.get('window');

const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  circle: 9999,
};

const GRID_COLUMNS = 3;
const GRID_GAP = SPACING.sm;
const CONTAINER_PADDING = SPACING.md;
// Calculate width for grid items: (Screen Width - (Padding * 2) - (Gap * (Cols - 1))) / Cols
const ITEM_WIDTH = (width - (CONTAINER_PADDING * 2) - (GRID_GAP * (GRID_COLUMNS - 1))) / GRID_COLUMNS;

export const Layout = {
  window: {
    width,
    height,
  },
  isSmallDevice: width < 375,
  isPad: width > 768,
  spacing: SPACING,
  radius: RADIUS,
  grid: {
    columns: GRID_COLUMNS,
    gap: GRID_GAP,
    itemWidth: ITEM_WIDTH,
    aspectRatio: 0.7, // Typical Anime Cover Aspect Ratio
  },
  iconSize: {
    sm: 16,
    md: 24,
    lg: 32,
    xl: 48,
  },
};

export const Shadows = StyleSheet.create({
  light: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  strong: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
});

export const CommonStyles = StyleSheet.create({
  flex1: { flex: 1 },
  center: { justifyContent: 'center', alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
