import React from 'react';
import {
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  View,
  TouchableOpacityProps,
  ViewStyle,
  TextStyle,
  I18nManager,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends TouchableOpacityProps {
  label?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  iconSize?: number;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  label,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  iconSize,
  fullWidth = false,
  style,
  disabled,
  children,
  ...props
}) => {
  const isDisabled = disabled || isLoading;

  const getBackgroundColor = () => {
    if (isDisabled && variant === 'primary') return '#A1A1AA'; // Disabled gray
    switch (variant) {
      case 'primary':
        return '#007AFF'; // iOS System Blue
      case 'secondary':
        return '#F2F2F7'; // iOS System Gray 6
      case 'destructive':
        return '#FF3B30'; // iOS System Red
      case 'outline':
      case 'ghost':
        return 'transparent';
      default:
        return '#007AFF';
    }
  };

  const getTextColor = () => {
    if (isDisabled && variant !== 'primary') return '#A1A1AA';
    switch (variant) {
      case 'primary':
      case 'destructive':
        return '#FFFFFF';
      case 'secondary':
        return '#000000';
      case 'outline':
      case 'ghost':
        return '#007AFF';
      default:
        return '#FFFFFF';
    }
  };

  const getBorder = (): ViewStyle => {
    if (variant === 'outline') {
      return {
        borderWidth: 1.5,
        borderColor: isDisabled ? '#A1A1AA' : '#007AFF',
      };
    }
    return {};
  };

  const getPadding = (): ViewStyle => {
    switch (size) {
      case 'sm':
        return { paddingVertical: 8, paddingHorizontal: 12 };
      case 'lg':
        return { paddingVertical: 16, paddingHorizontal: 24 };
      case 'md':
      default:
        return { paddingVertical: 12, paddingHorizontal: 16 };
    }
  };

  const getTextSize = (): TextStyle => {
    switch (size) {
      case 'sm':
        return { fontSize: 14 };
      case 'lg':
        return { fontSize: 18 };
      case 'md':
      default:
        return { fontSize: 16 };
    }
  };

  const resolvedIconSize = iconSize || (size === 'sm' ? 16 : size === 'lg' ? 24 : 20);
  const textColor = getTextColor();

  return (
    <TouchableOpacity
      style={[
        styles.container,
        { backgroundColor: getBackgroundColor() },
        getBorder(),
        getPadding(),
        fullWidth ? styles.fullWidth : null,
        style,
      ]}
      disabled={isDisabled}
      activeOpacity={0.7}
      {...props}
    >
      {isLoading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <View style={styles.contentContainer}>
          {leftIcon && (
            <Ionicons
              name={leftIcon}
              size={resolvedIconSize}
              color={textColor}
              style={label ? styles.leftIcon : undefined}
            />
          )}
          
          {label && (
            <Text
              style={[
                styles.text,
                getTextSize(),
                { color: textColor },
              ]}
            >
              {label}
            </Text>
          )}
          
          {children}

          {rightIcon && (
            <Ionicons
              name={rightIcon}
              size={resolvedIconSize}
              color={textColor}
              style={label ? styles.rightIcon : undefined}
            />
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: '600',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  leftIcon: {
    marginRight: I18nManager.isRTL ? 0 : 8,
    marginLeft: I18nManager.isRTL ? 8 : 0,
  },
  rightIcon: {
    marginLeft: I18nManager.isRTL ? 0 : 8,
    marginRight: I18nManager.isRTL ? 8 : 0,
  },
});
