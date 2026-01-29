import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { Anime } from '../../types';

interface AnimeGridItemProps {
  anime: Anime;
  onPress: () => void;
}

const { width } = Dimensions.get('window');
// Calculations for 3 items per row
// Screen Width - (ListPadding * 2) - (ItemMargin * 2 * 3 Items)
const LIST_PADDING = 8;
const ITEM_MARGIN = 4;
const NUM_COLUMNS = 3;
const TOTAL_HORIZONTAL_PADDING = (LIST_PADDING * 2) + (ITEM_MARGIN * 2 * NUM_COLUMNS);

const ITEM_WIDTH = (width - TOTAL_HORIZONTAL_PADDING) / NUM_COLUMNS;
const ITEM_HEIGHT = ITEM_WIDTH * 1.5; // Standard poster aspect ratio 2:3

export const AnimeGridItem: React.FC<AnimeGridItemProps> = ({ anime, onPress }) => {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: anime.coverImage }}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.title} numberOfLines={2}>
          {anime.name}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: ITEM_WIDTH,
    margin: ITEM_MARGIN,
    marginBottom: 16,
  },
  imageContainer: {
    width: ITEM_WIDTH,
    height: ITEM_HEIGHT,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#e1e1e1',
    // iOS Shadow
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 3.84,
    // Android Shadow
    elevation: 3,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  textContainer: {
    marginTop: 6,
    alignItems: 'center',
  },
  title: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    lineHeight: 16,
  },
});