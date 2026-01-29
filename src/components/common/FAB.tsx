import React, { useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Text,
  Platform,
  I18nManager,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export interface FABAction {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}

interface FABProps {
  actions?: FABAction[];
  onPress?: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  color?: string;
  tintColor?: string;
}

/**
 * Floating Action Button with support for speed-dial actions.
 * Supports RTL layout automatically via I18nManager checks or Flexbox.
 */
export const FAB: React.FC<FABProps> = ({
  actions = [],
  onPress,
  icon = 'add',
  color = '#007AFF',
  tintColor = '#FFFFFF',
}) => {
  const [expanded, setExpanded] = useState(false);
  const animation = useRef(new Animated.Value(0)).current;

  const toggleMenu = () => {
    if (actions.length === 0) {
      onPress?.();
      return;
    }

    const toValue = expanded ? 0 : 1;
    
    Animated.spring(animation, {
      toValue,
      useNativeDriver: true,
      friction: 5,
      tension: 40,
    }).start();

    setExpanded(!expanded);
  };

  const handleActionPress = (actionOnPress: () => void) => {
    toggleMenu();
    // Small delay to allow animation to start closing before navigation
    setTimeout(() => {
      actionOnPress();
    }, 100);
  };

  const rotation = animation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '45deg'],
  });

  const renderAction = (action: FABAction, index: number) => {
    const translateY = animation.interpolate({
      inputRange: [0, 1],
      outputRange: [0, -60 * (index + 1)],
    });

    const opacity = animation.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: [0, 0, 1],
    });

    const scale = animation.interpolate({
      inputRange: [0, 1],
      outputRange: [0.8, 1],
    });

    return (
      <Animated.View
        key={index}
        style={[
          styles.actionContainer,
          {
            opacity,
            transform: [{ translateY }, { scale }],
            zIndex: -index,
          },
        ]}
      >
        <View style={styles.labelContainer}>
          <Text style={styles.actionLabel}>{action.label}</Text>
        </View>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => handleActionPress(action.onPress)}
          style={styles.actionButton}
        >
          <Ionicons name={action.icon} size={20} color={color} />
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container} pointerEvents="box-none">
      {/* Backdrop to close menu when clicking outside */}
      {expanded && (
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={toggleMenu}
        />
      )}

      <View style={styles.fabContainer} pointerEvents="box-none">
        {actions.map((action, index) => renderAction(action, index))}

        <TouchableOpacity
          activeOpacity={0.9}
          onPress={toggleMenu}
          style={[styles.mainButton, { backgroundColor: color }]}
        >
          <Animated.View style={{ transform: [{ rotate: rotation }] }}>
            <Ionicons name={icon} size={28} color={tintColor} />
          </Animated.View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
    elevation: 999,
  },
  fabContainer: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    // For RTL, react-native handles 'right' correctly if I18nManager.isRTL is set,
    // or we can explicitly swap logic. Usually, standard RN behavior mirrors styling if enabled.
    // However, explicit 'start'/'end' is better. 
    // Since React Native 0.65+, 'right' moves to left in RTL if 'start' isn't used? 
    // Actually, 'right' stays on the physical right unless using 'end'.
    // Let's rely on standard positioning. For RTL apps, FABs are usually on the left (start).
    // We'll use start/end friendly styles where possible or conditional.
    ...(I18nManager.isRTL ? { left: 24, right: undefined } : { right: 24, left: undefined }),
    alignItems: 'center',
  },
  mainButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
  },
  actionContainer: {
    position: 'absolute',
    bottom: 0,
    flexDirection: I18nManager.isRTL ? 'row-reverse' : 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    width: 200, // Wide enough to hold label
    paddingRight: 8, // Center align correction relative to main button
    ...(I18nManager.isRTL ? { paddingLeft: 8, paddingRight: 0 } : {}),
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  labelContainer: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 12,
    marginLeft: 12,
  },
  actionLabel: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
});
