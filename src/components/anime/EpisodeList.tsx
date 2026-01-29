import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Episode } from '../../types';
import { clsx } from 'clsx';

interface EpisodeListProps {
  episodes: Episode[];
  onEpisodePress: (episode: Episode) => void;
}

const { width } = Dimensions.get('window');

export const EpisodeList: React.FC<EpisodeListProps> = ({
  episodes,
  onEpisodePress,
}) => {
  const sortedEpisodes = [...episodes].sort((a, b) => a.number - b.number);

  const formatDuration = (ms: number) => {
    if (!ms) return '';
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const renderEpisodeItem = ({ item }: { item: Episode }) => {
    // Calculate progress percentage if partially watched
    const progress = item.duration > 0 ? item.playbackPosition / item.duration : 0;
    const showProgress = progress > 0 && progress < 0.95;

    return (
      <TouchableOpacity
        style={styles.itemContainer}
        onPress={() => onEpisodePress(item)}
        activeOpacity={0.7}
      >
        <View style={styles.thumbnailContainer}>
          {item.thumbnailUrl ? (
            <Image source={{ uri: item.thumbnailUrl }} style={styles.thumbnail} />
          ) : (
            <View style={styles.placeholderThumbnail}>
              <Ionicons name="play" size={24} color="#A1A1AA" />
            </View>
          )}
          
          {/* Watched Badge */}
          {item.isWatched && (
            <View style={styles.watchedBadge}>
              <Ionicons name="checkmark" size={10} color="#FFF" />
            </View>
          )}

          {/* Progress Bar */}
          {showProgress && (
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
            </View>
          )}
        </View>

        <View style={styles.infoContainer}>
          <View style={styles.headerRow}>
            <Text style={styles.episodeNumber}>
              Episode {item.number}
            </Text>
            <Text style={styles.duration}>
              {formatDuration(item.duration)}
            </Text>
          </View>
          
          <Text style={styles.title} numberOfLines={1}>
            {item.title || `Episode ${item.number}`}
          </Text>
          
          <View style={styles.metaRow}>
             {/* Add any extra meta info here if needed */}
          </View>
        </View>

        <View style={styles.actionContainer}>
          <Ionicons name="play-circle-outline" size={32} color="#007AFF" />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <FlatList
      data={sortedEpisodes}
      keyExtractor={(item) => item.id}
      renderItem={renderEpisodeItem}
      contentContainerStyle={styles.listContent}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      ListEmptyComponent={
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No episodes available yet.</Text>
        </View>
      }
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: 40,
  },
  itemContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  thumbnailContainer: {
    width: 100,
    height: 60,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#F2F2F7',
    position: 'relative',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderThumbnail: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  watchedBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 10,
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressBarContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#007AFF',
  },
  infoContainer: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  episodeNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  duration: {
    fontSize: 12,
    color: '#8E8E93',
  },
  title: {
    fontSize: 15,
    color: '#3A3A3C',
  },
  metaRow: {
    flexDirection: 'row',
    marginTop: 2,
  },
  actionContainer: {
    marginLeft: 8,
    justifyContent: 'center',
  },
  separator: {
    height: 1,
    backgroundColor: '#E5E5EA',
    marginLeft: 16,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    color: '#8E8E93',
    fontSize: 16,
  },
});
