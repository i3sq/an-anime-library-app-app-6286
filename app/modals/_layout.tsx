import { Stack } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';

export default function ModalsLayout() {
  return (
    <Stack
      screenOptions={{
        presentation: 'modal',
        headerShown: false,
        animation: Platform.OS === 'ios' ? 'default' : 'slide_from_bottom',
        contentStyle: {
          backgroundColor: '#121212',
        }
      }}
    >
      <Stack.Screen 
        name="add-anime" 
        options={{ 
          title: 'Add New Anime',
          headerShown: false 
        }} 
      />
      <Stack.Screen 
        name="add-season" 
        options={{ 
          title: 'Add Season',
          headerShown: false
        }} 
      />
      <Stack.Screen 
        name="add-episode" 
        options={{ 
          title: 'Add Episode',
          headerShown: false
        }} 
      />
    </Stack>
  );
}