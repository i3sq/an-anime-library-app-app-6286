import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme, Platform } from 'react-native';
import { BlurView } from 'expo-blur';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // iOS-style colors
  const activeColor = isDark ? '#0A84FF' : '#007AFF';
  const inactiveColor = isDark ? '#8E8E93' : '#8E8E93';
  const backgroundColor = isDark ? '#1C1C1E' : '#F2F2F7';
  const tabBarStyle = isDark ? { backgroundColor: '#1C1C1E' } : { backgroundColor: '#FFFFFF' };

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        tabBarActiveTintColor: activeColor,
        tabBarInactiveTintColor: inactiveColor,
        tabBarStyle: {
          ...tabBarStyle,
          borderTopWidth: 0.5,
          borderTopColor: isDark ? '#38383A' : '#C6C6C8',
          height: Platform.OS === 'ios' ? 88 : 60,
          paddingBottom: Platform.OS === 'ios' ? 28 : 8,
        },
        headerStyle: {
          backgroundColor: isDark ? '#000000' : '#FFFFFF',
        },
        headerTitleStyle: {
          color: isDark ? '#FFFFFF' : '#000000',
          fontWeight: '600',
        },
        // Use BlurView for iOS standard translucency if desired, 
        // but strictly defining colors ensures consistency across Expo Go.
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Library',
          headerTitle: 'Anime Library',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="grid" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          headerTitle: 'Preferences',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings-sharp" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}