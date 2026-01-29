import React from 'react';
import {
  View,
  StyleSheet,
  ViewProps,
  useColorScheme,
  StyleProp,
  ViewStyle,
  Platform,
} from 'react-native';

interface BlurContainerProps extends ViewProps {
  intensity?: 'low' | 'medium' | 'high';
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * A cross-platform container that mimics the iOS Blur Effect.
 * Since expo-blur is not listed in dependencies, we use semi-transparent views
 * which provide a glass-like feel on both iOS and Android.
 */
export const BlurContainer: React.FC<BlurContainerProps> = ({
  intensity = 'medium',
  children,
  style,
  ...props
}) => {
  const theme = useColorScheme();
  const isDark = theme === 'dark';

  const getBackgroundColor = () => {
    const baseColor = isDark ? '30, 30, 30' : '255, 255, 255';
    
    switch (intensity) {
      case 'low':
        return `rgba(${baseColor}, 0.7)`;
      case 'high':
        return `rgba(${baseColor}, 0.95)`;
      case 'medium':
      default:
        return `rgba(${baseColor}, 0.85)`;
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: getBackgroundColor(),
          borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
        },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderWidth: 1,
    // iOS shadow for depth if not flat
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
});
