import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, I18nManager } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface SettingsOptionProps {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  type?: 'link' | 'toggle' | 'value' | 'action';
  value?: boolean | string;
  onPress?: () => void;
  onValueChange?: (val: boolean) => void;
  color?: string;
  isDestructive?: boolean;
}

export const SettingsOption: React.FC<SettingsOptionProps> = ({
  label,
  icon,
  type = 'link',
  value,
  onPress,
  onValueChange,
  color = '#3498db',
  isDestructive = false,
}) => {
  const isRTL = I18nManager.isRTL;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={type === 'toggle' ? () => onValueChange?.(!(value as boolean)) : onPress}
      disabled={type === 'toggle'}
      activeOpacity={type === 'toggle' ? 1 : 0.7}
    >
      <View style={styles.leftContent}>
        {icon && (
          <View style={[styles.iconContainer, { backgroundColor: isDestructive ? '#FF3B3015' : color + '15' }]}>
            <Ionicons name={icon} size={20} color={isDestructive ? '#FF3B30' : color} />
          </View>
        )}
        <Text style={[styles.label, isDestructive && styles.destructiveLabel]}>
          {label}
        </Text>
      </View>

      <View style={styles.rightContent}>
        {type === 'toggle' && (
          <Switch
            value={value as boolean}
            onValueChange={onValueChange}
            trackColor={{ false: '#e0e0e0', true: color }}
            ios_backgroundColor="#e0e0e0"
          />
        )}
        
        {type === 'value' && (
          <Text style={styles.valueText}>{value as string}</Text>
        )}
        
        {(type === 'link' || type === 'action') && (
          <Ionicons 
            name={isRTL ? "chevron-back" : "chevron-forward"} 
            size={20} 
            color="#C7C7CC" 
          />
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: 'white',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5EA',
  },
  leftContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  rightContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    minWidth: 50,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  label: {
    fontSize: 16,
    color: '#000000',
    fontWeight: '400',
  },
  destructiveLabel: {
    color: '#FF3B30',
  },
  valueText: {
    fontSize: 16,
    color: '#8E8E93',
    marginRight: 4,
  },
});