import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
  Image,
  TouchableWithoutFeedback,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { v4 as uuidv4 } from 'uuid';
import { useAnimeStore } from '../../src/store/useAnimeStore';
import { RootStackParamList, Season, Anime } from '../../src/types';

type AddSeasonRouteProp = RouteProp<RootStackParamList, 'AddSeason'>;

export default function AddSeasonScreen() {
  const navigation = useNavigation();
  const route = useRoute<AddSeasonRouteProp>();
  const { animes, addSeason } = useAnimeStore();

  const [selectedAnimeId, setSelectedAnimeId] = useState<string | null>(route.params?.animeId || null);
  const [title, setTitle] = useState('');
  const [isPickerVisible, setPickerVisible] = useState(false);

  // Pre-fill title if anime is selected and has existing seasons
  useEffect(() => {
    if (selectedAnimeId) {
      const anime = animes.find(a => a.id === selectedAnimeId);
      if (anime) {
        const nextOrder = anime.seasons.length + 1;
        if (!title) setTitle(`Season ${nextOrder}`);
      }
    }
  }, [selectedAnimeId, animes]);

  const selectedAnime = animes.find(a => a.id === selectedAnimeId);
  const isValid = !!selectedAnimeId && title.trim().length > 0;

  const handleSave = () => {
    if (!isValid || !selectedAnimeId) return;

    const anime = animes.find(a => a.id === selectedAnimeId);
    if (!anime) return;

    const newSeason: Season = {
      id: uuidv4(),
      animeId: selectedAnimeId,
      title: title.trim(),
      order: anime.seasons.length + 1,
      episodes: [],
      createdAt: new Date().toISOString(),
    };

    addSeason(newSeason);
    navigation.goBack();
  };

  const renderAnimeItem = ({ item }: { item: Anime }) => (
    <TouchableOpacity
      style={styles.pickerItem}
      onPress={() => {
        setSelectedAnimeId(item.id);
        setPickerVisible(false);
      }}
    >
      <Image source={{ uri: item.coverImage }} style={styles.pickerImage} />
      <View style={styles.pickerTextContainer}>
        <Text style={styles.pickerItemTitle}>{item.name}</Text>
        <Text style={styles.pickerItemSubtitle}>{item.seasons.length} Seasons</Text>
      </View>
      {selectedAnimeId === item.id && (
        <Ionicons name="checkmark" size={24} color="#007AFF" />
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
          <Text style={styles.headerBtnText}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Season</Text>
        <TouchableOpacity
          onPress={handleSave}
          style={[styles.headerBtn, !isValid && styles.disabledBtn]}
          disabled={!isValid}
        >
          <Text style={[styles.headerBtnText, styles.saveText, !isValid && styles.disabledText]}>
            Save
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {/* Anime Selector */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Select Anime</Text>
          <TouchableOpacity
            style={styles.selector}
            onPress={() => !route.params?.animeId && setPickerVisible(true)}
            disabled={!!route.params?.animeId}
          >
            {selectedAnime ? (
              <View style={styles.selectedContainer}>
                <Image source={{ uri: selectedAnime.coverImage }} style={styles.selectedImage} />
                <Text style={styles.selectedText}>{selectedAnime.name}</Text>
              </View>
            ) : (
              <Text style={styles.placeholderText}>Choose an anime...</Text>
            )}
            {!route.params?.animeId && (
              <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
            )}
          </TouchableOpacity>
        </View>

        {/* Title Input */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Season Title</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Season 1"
            value={title}
            onChangeText={setTitle}
            placeholderTextColor="#C7C7CC"
          />
        </View>
      </View>

      {/* Anime Picker Modal */}
      <Modal
        visible={isPickerVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setPickerVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Anime</Text>
            <TouchableOpacity onPress={() => setPickerVisible(false)}>
              <Text style={styles.modalClose}>Close</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={animes}
            keyExtractor={item => item.id}
            renderItem={renderAnimeItem}
            contentContainerStyle={styles.listContent}
          />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 0.5,
    borderBottomColor: '#C6C6C8',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
  },
  headerBtn: {
    padding: 8,
  },
  headerBtnText: {
    fontSize: 17,
    color: '#007AFF',
  },
  saveText: {
    fontWeight: '600',
  },
  disabledBtn: {
    opacity: 0.5,
  },
  disabledText: {
    color: '#999999',
  },
  content: {
    padding: 20,
  },
  formGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 13,
    color: '#636366',
    marginBottom: 8,
    textTransform: 'uppercase',
    paddingLeft: 4,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    fontSize: 17,
    color: '#000000',
    borderWidth: 0.5,
    borderColor: '#C6C6C8',
  },
  selector: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 0.5,
    borderColor: '#C6C6C8',
    minHeight: 50,
  },
  selectedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedImage: {
    width: 30,
    height: 30,
    borderRadius: 6,
    marginRight: 10,
    backgroundColor: '#E5E5EA',
  },
  selectedText: {
    fontSize: 17,
    color: '#000000',
    fontWeight: '500',
  },
  placeholderText: {
    fontSize: 17,
    color: '#C7C7CC',
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 0.5,
    borderBottomColor: '#C6C6C8',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  modalClose: {
    fontSize: 17,
    color: '#007AFF',
  },
  listContent: {
    padding: 16,
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  pickerImage: {
    width: 40,
    height: 56,
    borderRadius: 6,
    backgroundColor: '#E5E5EA',
  },
  pickerTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  pickerItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
  },
  pickerItemSubtitle: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 2,
  },
});
