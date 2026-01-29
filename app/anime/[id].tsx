import React, { useState, useMemo } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  StyleSheet, 
  TouchableOpacity, 
  Dimensions, 
  Platform,
  I18nManager
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Anime, Season, Episode } from '../../src/types';
import { useAnimeStore } from '../../src/store/animeStore';

const { width } = Dimensions.get('window');

export default function AnimeDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  // Assuming store selector pattern
  const anime = useAnimeStore(state => 
    state.animes.find((a: Anime) => a.id === id)
  );

  const [selectedSeasonId, setSelectedSeasonId] = useState<string | null>(null);

  // Set initial season
  React.useEffect(() => {
    if (anime?.seasons?.length && !selectedSeasonId) {
      setSelectedSeasonId(anime.seasons[0].id);
    }
  }, [anime, selectedSeasonId]);

  const activeSeason = useMemo(() => 
    anime?.seasons.find(s => s.id === selectedSeasonId),
  [anime, selectedSeasonId]);

  if (!anime) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.center}>
          <Text style={styles.errorText}>Anime not found</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const renderEpisodeItem = (episode: Episode, index: number) => (
    <TouchableOpacity
      key={episode.id}
      style={styles.episodeCard}
      activeOpacity={0.7}
      onPress={() => router.push(`/player/${episode.id}`)}
    >
      <View style={styles.episodeThumbnailContainer}>
        <Image
          source={{ uri: episode.thumbnailUrl || anime.coverImage }}
          style={styles.episodeThumbnail}
          contentFit="cover"
        />
        <View style={styles.playIconOverlay}>
          <Ionicons name="play-circle" size={32} color="rgba(255,255,255,0.9)" />
        </View>
        {episode.isWatched && (
          <View style={styles.watchedBadge}>
            <Ionicons name="checkmark" size={12} color="white" />
          </View>
        )}
      </View>
      <View style={styles.episodeInfo}>
        <Text style={styles.episodeNumber}>Episode {episode.number}</Text>
        <Text style={styles.episodeTitle} numberOfLines={2}>
          {episode.title || `Episode ${episode.number}`}
        </Text>
        <Text style={styles.episodeDuration}>
          {Math.floor(episode.duration / 60000)} min
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Image */}
        <View style={styles.headerContainer}>
          <Image
            source={{ uri: anime.coverImage }}
            style={styles.headerImage}
            contentFit="cover"
          />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.8)']}
            style={styles.gradientOverlay}
          />
          
          {/* Navigation Header Overlay */}
          <View style={[styles.navBar, { top: insets.top }]}>
            <TouchableOpacity 
              style={styles.navButton} 
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>
          </View>

          <View style={styles.headerContent}>
            <Text style={styles.animeTitle}>{anime.name}</Text>
            <Text style={styles.animeMeta}>
              {anime.seasons.length} Seasons • {anime.seasons.reduce((acc, s) => acc + s.episodes.length, 0)} Episodes
            </Text>
          </View>
        </View>

        <View style={styles.contentContainer}>
          {/* Actions */}
          <View style={styles.actionRow}>
            <TouchableOpacity 
              style={styles.playButton} 
              onPress={() => {
                // Play first episode of first season or continue watching
                const firstEp = anime.seasons[0]?.episodes[0];
                if (firstEp) router.push(`/player/${firstEp.id}`);
              }}
            >
              <Ionicons name="play" size={24} color="black" />
              <Text style={styles.playButtonText}>Start Watching</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.iconButton}>
              <Ionicons name="add" size={24} color="white" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton}>
              <Ionicons name="share-outline" size={24} color="white" />
            </TouchableOpacity>
          </View>

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Story</Text>
            <Text style={styles.descriptionText}>
              {anime.description}
            </Text>
          </View>

          {/* Seasons Tabs */}
          {anime.seasons.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Seasons</Text>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                style={styles.seasonTabs}
              >
                {anime.seasons.map((season) => (
                  <TouchableOpacity
                    key={season.id}
                    style={[
                      styles.seasonTab,
                      selectedSeasonId === season.id && styles.seasonTabActive
                    ]}
                    onPress={() => setSelectedSeasonId(season.id)}
                  >
                    <Text style={[
                      styles.seasonTabText,
                      selectedSeasonId === season.id && styles.seasonTabTextActive
                    ]}>
                      {season.title}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Episodes List */}
          <View style={styles.episodesList}>
            {activeSeason?.episodes.map((ep, index) => renderEpisodeItem(ep, index))}
            {(!activeSeason || activeSeason.episodes.length === 0) && (
              <Text style={styles.emptyText}>No episodes available in this season.</Text>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f0f',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  headerContainer: {
    height: 400,
    width: '100%',
    position: 'relative',
  },
  headerImage: {
    width: '100%',
    height: '100%',
  },
  gradientOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '60%',
  },
  navBar: {
    position: 'absolute',
    left: 20,
    zIndex: 10,
  },
  navButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContent: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
  animeTitle: {
    color: 'white',
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  animeMeta: {
    color: '#ccc',
    fontSize: 14,
    fontWeight: '600',
  },
  contentContainer: {
    padding: 20,
    marginTop: -20,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    gap: 12,
  },
  playButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'white',
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  playButtonText: {
    color: 'black',
    fontSize: 16,
    fontWeight: 'bold',
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2a2a2a',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  descriptionText: {
    color: '#ccc',
    fontSize: 16,
    lineHeight: 24,
    textAlign: I18nManager.isRTL ? 'right' : 'left',
    writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
  },
  seasonTabs: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  seasonTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1a1a1a',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#333',
  },
  seasonTabActive: {
    backgroundColor: '#fff',
    borderColor: '#fff',
  },
  seasonTabText: {
    color: '#888',
    fontSize: 14,
    fontWeight: '600',
  },
  seasonTabTextActive: {
    color: '#000',
  },
  episodesList: {
    gap: 16,
  },
  episodeCard: {
    flexDirection: 'row',
    height: 80,
    gap: 12,
  },
  episodeThumbnailContainer: {
    width: 140,
    height: '100%',
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#222',
  },
  episodeThumbnail: {
    width: '100%',
    height: '100%',
  },
  playIconOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  watchedBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#4CAF50',
    borderRadius: 4,
    padding: 2,
  },
  episodeInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  episodeNumber: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
    opacity: 0.7,
  },
  episodeTitle: {
    color: 'white',
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 4,
    lineHeight: 20,
  },
  episodeDuration: {
    color: '#666',
    fontSize: 12,
  },
  errorText: {
    color: 'white',
    fontSize: 18,
    marginBottom: 20,
  },
  backButton: {
    padding: 12,
    backgroundColor: '#333',
    borderRadius: 8,
  },
  backButtonText: {
    color: 'white',
  },
  emptyText: {
    color: '#666',
    fontStyle: 'italic',
    marginTop: 10,
  }
});