import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Dimensions,
  Platform,
  Modal,
  Pressable,
  StatusBar,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { create } from 'zustand';
import { Anime } from '../../src/types';

// --- Mock Store (In a real app, this would be in src/store/animeStore.ts) ---
interface AnimeStore {
  animeList: Anime[];
  addAnime: (anime: Anime) => void;
}

// Minimal store implementation for demonstration purposes
const useAnimeStore = create<AnimeStore>((set) => ({
  animeList: [
    // Sample Data
    {
      id: '1',
      name: 'Attack on Titan',
      description: 'Humanity lives inside cities surrounded by enormous walls.',
      coverImage: 'https://upload.wikimedia.org/wikipedia/en/d/d6/Shingeki_no_Kyojin_manga_volume_1.jpg',
      seasons: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '2',
      name: 'One Piece',
      description: 'Monkey D. Luffy explores the Grand Line.',
      coverImage: 'https://upload.wikimedia.org/wikipedia/en/c/cb/One_Piece_blue_logo.svg',
      seasons: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '3',
      name: 'Naruto',
      description: 'Naruto Uzumaki wants to become the Hokage.',
      coverImage: 'https://upload.wikimedia.org/wikipedia/en/9/94/NarutoCoverTankobon1.jpg',
      seasons: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '4',
      name: 'Demon Slayer',
      description: 'Tanjiro Kamado seeks to cure his sister.',
      coverImage: 'https://upload.wikimedia.org/wikipedia/en/4/40/Kimetsu_no_Yaiba_manga_volume_1.jpg',
      seasons: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
  addAnime: (anime) => set((state) => ({ animeList: [...state.animeList, anime] })),
}));

// --- Component ---

const { width } = Dimensions.get('window');
const COLUMN_COUNT = 3;
const SPACING = 10;
const ITEM_WIDTH = (width - SPACING * (COLUMN_COUNT + 1)) / COLUMN_COUNT;

export default function LibraryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { animeList } = useAnimeStore();
  const [isFabOpen, setIsFabOpen] = useState(false);

  const handleAnimePress = (animeId: string) => {
    router.push({
      pathname: '/(routes)/anime-details',
      params: { animeId },
    } as any);
  };

  const handleAddAction = (action: 'anime' | 'season' | 'episode') => {
    setIsFabOpen(false);
    switch (action) {
      case 'anime':
        router.push('/(routes)/add-anime' as any);
        break;
      case 'season':
        router.push('/(routes)/add-season' as any);
        break;
      case 'episode':
        router.push('/(routes)/add-episode' as any);
        break;
    }
  };

  const renderItem = ({ item }: { item: Anime }) => (
    <TouchableOpacity
      style={styles.itemContainer}
      onPress={() => handleAnimePress(item.id)}
      activeOpacity={0.8}
    >
      <Image
        source={{ uri: item.coverImage }}
        style={styles.coverImage}
        contentFit="cover"
        transition={200}
      />
      <View style={styles.titleContainer}>
        <Text style={styles.titleText} numberOfLines={2}>
          {item.name}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="default" />
      <FlatList
        data={animeList}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        numColumns={COLUMN_COUNT}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 100 },
        ]}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
      />

      {/* FAB Overlay Background */}
      {isFabOpen && (
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => setIsFabOpen(false)}
        >
          <View style={styles.backdrop} />
        </Pressable>
      )}

      {/* FAB Actions */}
      {isFabOpen && (
        <View style={[styles.fabMenu, { bottom: 80 + insets.bottom }]}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleAddAction('episode')}
          >
            <Text style={styles.actionText}>Add Episode</Text>
            <View style={[styles.miniFab, { backgroundColor: '#5856D6' }]}>
              <Ionicons name="videocam" size={20} color="white" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleAddAction('season')}
          >
            <Text style={styles.actionText}>Add Season</Text>
            <View style={[styles.miniFab, { backgroundColor: '#FF9500' }]}>
              <Ionicons name="albums" size={20} color="white" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleAddAction('anime')}
          >
            <Text style={styles.actionText}>Add Anime</Text>
            <View style={[styles.miniFab, { backgroundColor: '#FF2D55' }]}>
              <Ionicons name="book" size={20} color="white" />
            </View>
          </TouchableOpacity>
        </View>
      )}

      {/* Main FAB */}
      <TouchableOpacity
        style={[styles.fab, { bottom: 20 + insets.bottom }]}
        onPress={() => setIsFabOpen(!isFabOpen)}
        activeOpacity={0.9}
      >
        <Ionicons
          name="add"
          size={32}
          color="white"
          style={{ transform: [{ rotate: isFabOpen ? '45deg' : '0deg' }] }}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  listContent: {
    padding: SPACING,
  },
  columnWrapper: {
    justifyContent: 'flex-start',
    gap: SPACING,
  },
  itemContainer: {
    width: ITEM_WIDTH,
    marginBottom: SPACING,
    borderRadius: 8,
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  coverImage: {
    width: '100%',
    height: ITEM_WIDTH * 1.5,
    backgroundColor: '#E1E1E6',
  },
  titleContainer: {
    padding: 8,
    height: 50,
    justifyContent: 'center',
  },
  titleText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1C1C1E',
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
    zIndex: 100,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  fabMenu: {
    position: 'absolute',
    right: 24,
    alignItems: 'flex-end',
    zIndex: 99,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  actionText: {
    marginRight: 12,
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    overflow: 'hidden',
  },
  miniFab: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});