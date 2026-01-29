import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  I18nManager,
} from 'react-native';
import { Season } from '../../types';
import { clsx } from 'clsx';

interface SeasonSelectorProps {
  seasons: Season[];
  selectedSeasonId: string;
  onSelect: (seasonId: string) => void;
}

export const SeasonSelector: React.FC<SeasonSelectorProps> = ({
  seasons,
  selectedSeasonId,
  onSelect,
}) => {
  // Sort seasons by order to ensure correct display sequence
  const sortedSeasons = [...seasons].sort((a, b) => a.order - b.order);

  if (seasons.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        style={styles.scrollView}
      >
        {sortedSeasons.map((season) => {
          const isSelected = season.id === selectedSeasonId;
          return (
            <TouchableOpacity
              key={season.id}
              onPress={() => onSelect(season.id)}
              activeOpacity={0.7}
              style={[
                styles.seasonChip,
                isSelected && styles.seasonChipSelected,
              ]}
            >
              <Text
                style={[
                  styles.seasonText,
                  isSelected && styles.seasonTextSelected,
                ]}
              >
                {season.title}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
  },
  scrollView: {
    flexGrow: 0,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    gap: 10,
    // Flip direction if RTL to ensure natural scrolling order if needed,
    // though React Native ScrollView handles RTL automatically.
    flexDirection: I18nManager.isRTL ? 'row-reverse' : 'row',
  },
  seasonChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F2F2F7', // iOS system gray 6
    borderWidth: 1,
    borderColor: 'transparent',
  },
  seasonChipSelected: {
    backgroundColor: '#007AFF', // iOS system blue
    borderColor: '#0062CC',
  },
  seasonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#8E8E93',
  },
  seasonTextSelected: {
    color: '#FFFFFF',
  },
});
