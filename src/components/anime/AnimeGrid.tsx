import React from 'react';
import { FlatList, StyleSheet, View, Text } from 'react-native';
import { Anime } from '../../types';
import { AnimeGridItem } from './AnimeGridItem';

interface AnimeGridProps {
  data: Anime[];
  onPressItem: (anime: Anime) => void;
  ListHeaderComponent?: React.ComponentType<any> | React.ReactElement | null;
  contentContainerStyle?: any;
}

export const AnimeGrid: React.FC<AnimeGridProps> = ({
  data,
  onPressItem,
  ListHeaderComponent,
  contentContainerStyle,
}) => {
  const renderItem = ({ item }: { item: Anime }) => (
    <AnimeGridItem anime={item} onPress={() => onPressItem(item)} />
  );

  return (
    <FlatList
      data={data}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      numColumns={3}
      showsVerticalScrollIndicator={false}
      columnWrapperStyle={styles.columnWrapper}
      contentContainerStyle={[styles.listContent, contentContainerStyle]}
      ListHeaderComponent={ListHeaderComponent}
      ListEmptyComponent={
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No anime found.</Text>
          <Text style={styles.emptySubText}>Start building your collection!</Text>
        </View>
      }
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 8,
    paddingTop: 16,
    paddingBottom: 100, // Bottom padding to accommodate floating action buttons
  },
  columnWrapper: {
    justifyContent: 'flex-start',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
});