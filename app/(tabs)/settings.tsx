import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  Platform,
  TouchableOpacity,
  Alert,
  I18nManager,
} from 'react-native';
import { create } from 'zustand';
import { Ionicons } from '@expo/vector-icons';
import * as Updates from 'expo-updates';
import { AppSettings, ThemeMode } from '../../src/types';

// --- Mock Store (In a real app, this would be in src/store/settingsStore.ts) ---
interface SettingsStore extends AppSettings {
  setTheme: (theme: ThemeMode) => void;
  setRTL: (isRTL: boolean) => void;
  setAutoPlayNext: (enabled: boolean) => void;
  setDefaultPlaybackSpeed: (speed: number) => void;
}

const useSettingsStore = create<SettingsStore>((set) => ({
  theme: 'system',
  isRTL: I18nManager.isRTL,
  autoPlayNext: true,
  defaultPlaybackSpeed: 1.0,
  setTheme: (theme) => set({ theme }),
  setRTL: (isRTL) => set({ isRTL }),
  setAutoPlayNext: (autoPlayNext) => set({ autoPlayNext }),
  setDefaultPlaybackSpeed: (defaultPlaybackSpeed) => set({ defaultPlaybackSpeed }),
}));

// --- Components ---

const SectionHeader = ({ title }: { title: string }) => (
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionHeaderText}>{title.toUpperCase()}</Text>
  </View>
);

const SettingItem = ({
  icon,
  color,
  label,
  children,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  label: string;
  children?: React.ReactNode;
  onPress?: () => void;
}) => (
  <TouchableOpacity
    style={styles.itemContainer}
    onPress={onPress}
    disabled={!onPress}
    activeOpacity={0.7}
  >
    <View style={styles.itemLeft}>
      <View style={[styles.iconContainer, { backgroundColor: color }]}>
        <Ionicons name={icon} size={20} color="white" />
      </View>
      <Text style={styles.itemLabel}>{label}</Text>
    </View>
    <View style={styles.itemRight}>
      {children || <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />}
    </View>
  </TouchableOpacity>
);

export default function SettingsScreen() {
  const settings = useSettingsStore();

  const handleRTLToggle = (value: boolean) => {
    Alert.alert(
      'Restart Required',
      'Changing the language direction requires restarting the app.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Restart',
          style: 'destructive',
          onPress: async () => {
            settings.setRTL(value);
            I18nManager.forceRTL(value);
            try {
              await Updates.reloadAsync();
            } catch (e) {
              // Fallback for development where reloadAsync might fail
              Alert.alert('Info', 'Please manually restart the app to apply RTL changes.');
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <SectionHeader title="Appearance" />
      <View style={styles.sectionContainer}>
        <SettingItem icon="moon" color="#5856D6" label="Theme">
          <Text style={styles.valueText}>
            {settings.theme.charAt(0).toUpperCase() + settings.theme.slice(1)}
          </Text>
        </SettingItem>
      </View>

      <SectionHeader title="Localization" />
      <View style={styles.sectionContainer}>
        <SettingItem icon="language" color="#FF9500" label="Arabic Layout (RTL)">
          <Switch
            value={settings.isRTL}
            onValueChange={handleRTLToggle}
            trackColor={{ false: '#767577', true: '#34C759' }}
          />
        </SettingItem>
      </View>

      <SectionHeader title="Playback" />
      <View style={styles.sectionContainer}>
        <SettingItem icon="play-circle" color="#FF2D55" label="Auto Play Next">
          <Switch
            value={settings.autoPlayNext}
            onValueChange={settings.setAutoPlayNext}
            trackColor={{ false: '#767577', true: '#34C759' }}
          />
        </SettingItem>
        <View style={styles.separator} />
        <SettingItem icon="speedometer" color="#007AFF" label="Default Speed">
          <Text style={styles.valueText}>{settings.defaultPlaybackSpeed}x</Text>
        </SettingItem>
      </View>

      <SectionHeader title="About" />
      <View style={styles.sectionContainer}>
        <SettingItem icon="information" color="#8E8E93" label="Version">
          <Text style={styles.valueText}>1.0.0</Text>
        </SettingItem>
      </View>

      <Text style={styles.footerText}>Anime Library App © 2024</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  contentContainer: {
    paddingVertical: 20,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    paddingTop: 16,
  },
  sectionHeaderText: {
    fontSize: 13,
    color: '#6D6D72',
    fontWeight: '500',
  },
  sectionContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    marginHorizontal: 16,
    overflow: 'hidden',
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: 'white',
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  itemLabel: {
    fontSize: 16,
    color: '#000000',
  },
  valueText: {
    fontSize: 16,
    color: '#8E8E93',
    marginRight: 6,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#C6C6C8',
    marginLeft: 60,
  },
  footerText: {
    textAlign: 'center',
    marginTop: 32,
    color: '#8E8E93',
    fontSize: 13,
  },
});