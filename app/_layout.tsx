import React from 'react';
import { Platform, I18nManager } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator, CardStyleInterpolators } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootStackParamList } from '../src/types';

// Screen imports
import { HomeScreen } from '../src/screens/HomeScreen';
import { AnimeDetailsScreen } from '../src/screens/AnimeDetailsScreen';
import { VideoPlayerScreen } from '../src/screens/VideoPlayerScreen';
import { SettingsScreen } from '../src/screens/SettingsScreen';
import { AddAnimeScreen } from '../src/screens/AddAnimeScreen';
import { AddSeasonScreen } from '../src/screens/AddSeasonScreen';
import { AddEpisodeScreen } from '../src/screens/AddEpisodeScreen';

const Stack = createStackNavigator<RootStackParamList>();

export default function AppLayout() {
  const isRTL = I18nManager.isRTL;

  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={{
            headerStyle: {
              backgroundColor: '#ffffff',
              elevation: 0,
              shadowOpacity: 0,
              borderBottomWidth: 1,
              borderBottomColor: '#f0f0f0',
            },
            headerTitleStyle: {
              fontWeight: '600',
              fontSize: 17,
              fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
            },
            headerTintColor: '#000000',
            headerBackTitleVisible: false,
            cardStyle: { backgroundColor: '#f5f5f5' },
            cardStyleInterpolator: Platform.OS === 'ios' 
              ? CardStyleInterpolators.forHorizontalIOS 
              : CardStyleInterpolators.forFadeFromBottomAndroid,
          }}
        >
          {/* Main Screens */}
          <Stack.Screen 
            name="Home" 
            component={HomeScreen} 
            options={{ title: 'Library' }}
          />
          <Stack.Screen 
            name="AnimeDetails" 
            component={AnimeDetailsScreen}
            options={{ title: '' }}
          />
          <Stack.Screen 
            name="VideoPlayer" 
            component={VideoPlayerScreen}
            options={{ 
              headerShown: false,
              orientation: 'landscape',
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="Settings" 
            component={SettingsScreen}
            options={{ title: 'Settings' }}
          />
          
          {/* Creation Modal Flows */}
          <Stack.Group 
            screenOptions={{ 
              presentation: 'modal', 
              headerShown: true,
            }}
          >
            <Stack.Screen 
              name="AddAnime" 
              component={AddAnimeScreen}
              options={{ title: 'Add Anime' }}
            />
            <Stack.Screen 
              name="AddSeason" 
              component={AddSeasonScreen}
              options={{ title: 'Add Season' }}
            />
            <Stack.Screen 
              name="AddEpisode" 
              component={AddEpisodeScreen}
              options={{ title: 'Add Episode' }}
            />
          </Stack.Group>
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}