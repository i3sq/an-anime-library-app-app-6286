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
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { v4 as uuidv4 } from 'uuid';
import { useAnimeStore } from '../../src/store/useAnimeStore';
import { RootStackParamList, Anime, Season, Episode } from '../../src/types';

type AddEpisodeRouteProp = RouteProp<RootStackParamList, 'AddEpisode'>;

export default function AddEpisodeScreen() {
  const navigation = useNavigation();
  const route = useRoute<AddEpisodeRouteProp>();
  const { animes, addEpisode } = useAnimeStore();

  const [selectedAnimeId, setSelectedAnimeId] = useState<string | null>(route.params?.animeId || null);
  const [selectedSeasonId, setSelectedSeasonId] = useState<string | null>(route.params?.seasonId || null);
  
  const [episodeNumber, setEpisodeNumber] = useState('');
  const [title, setTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  
  // Modal States
  const [isAnimePickerVisible, setAnimePickerVisible] = useState(false);
  const [isSeasonPickerVisible, setSeasonPickerVisible] = useState(false);

  const selectedAnime = animes.find(a => a.id === selectedAnimeId);
  const selectedSeason = selectedAnime?.seasons.find(s => s.id === selectedSeasonId);

  // Auto-increment episode number when season changes
  useEffect(() => {
    if (selectedSeason) {
      const nextEp = selectedSeason.episodes.length + 1;
      setEpisodeNumber(nextEp.toString());
    }
  }, [selectedSeason]);

  const isValid = selectedAnimeId && selectedSeasonId && episodeNumber && videoUrl.trim().length > 0;

  const handleSave = () => {
    if (!isValid) return;

    const newEpisode: Episode = {
      id: uuidv4(),
      animeId: selectedAnimeId!,
      seasonId: selectedSeasonId!,
      number: parseFloat(episodeNumber),
      title: title.trim() || `Episode ${episodeNumber}`,
      videoUrl: videoUrl.trim(),
      isWatched: false,
      playbackPosition: 0,
      duration: 0,
      createdAt: new Date().toISOString(),
    };

    addEpisode(newEpisode);
    navigation.goBack();
  };

  // Renderers
  const renderAnimeItem = ({ item }: { item: Anime }) => (
    <TouchableOpacity
      style={styles.pickerItem}
      onPress={() => {
        setSelectedAnimeId(item.id);
        setSelectedSeasonId(null); // Reset season when anime changes
        setAnimePickerVisible(false);
      }}
    >
      <Image source={{ uri: item.coverImage }} style={styles.pickerImage} />
      <View style={styles.pickerTextContainer}>
        <Text style={styles.pickerItemTitle}>{item.name}</Text>
        <Text style={styles.pickerItemSubtitle}>{item.seasons.length} Seasons</Text>
      </View>
      {selectedAnimeId === item.id && <Ionicons name="checkmark" size={24} color="#007AFF" />}
    </TouchableOpacity>
  );

  const renderSeasonItem = ({ item }: { item: Season }) => (
    <TouchableOpacity
      style={styles.pickerItem}
      onPress={() => {
        setSelectedSeasonId(item.id);
        setSeasonPickerVisible(false);
      }}
    >
      <View style={[styles.pickerImage, { alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={{ fontSize: 20, color: '#8E8E93' }}>#</Text>
      </View>
      <View style={styles.pickerTextContainer}>
        <Text style={styles.pickerItemTitle}>{item.title}</Text>
        <Text style={styles.pickerItemSubtitle}>{item.episodes.length} Episodes</Text>
      </View>
      {selectedSeasonId === item.id && <Ionicons name="checkmark" size={24} color="#007AFF" />}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
          <Text style={styles.headerBtnText}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Episode</Text>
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

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content}>
          {/* Anime Selector */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Anime</Text>
            <TouchableOpacity
              style={styles.selector}
              onPress={() => !route.params?.animeId && setAnimePickerVisible(true)}
              disabled={!!route.params?.animeId}
            >
              {selectedAnime ? (
                <View style={styles.selectedContainer}>
                  <Image source={{ uri: selectedAnime.coverImage }} style={styles.selectedImage} />
                  <Text style={styles.selectedText}>{selectedAnime.name}</Text>
                </View>
              ) : (
                <Text style={styles.placeholderText}>Select Anime...</Text>
              )}
              {!route.params?.animeId && <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />}
            </TouchableOpacity>
          </View>

          {/* Season Selector */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Season</Text>
            <TouchableOpacity
              style={[styles.selector, !selectedAnimeId && styles.disabledSelector]}
              onPress={() => selectedAnimeId && !route.params?.seasonId && setSeasonPickerVisible(true)}
              disabled={!selectedAnimeId || !!route.params?.seasonId}
            >
              {selectedSeason ? (
                <Text style={styles.selectedText}>{selectedSeason.title}</Text>
              ) : (
                <Text style={styles.placeholderText}>
                  {selectedAnimeId ? 'Select Season...' : 'Select Anime First'}
                </Text>
              )}
              {!route.params?.seasonId && <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />}
            </TouchableOpacity>
          </View>

          {/* Details Row */}
          <View style={styles.row}>
            <View style={[styles.formGroup, { flex: 1, marginRight: 10 }]}>
              <Text style={styles.label}>Episode #</Text>
              <TextInput
                style={styles.input}
                value={episodeNumber}
                onChangeText={setEpisodeNumber}
                keyboardType="numeric"
                placeholder="1"
                placeholderTextColor="#C7C7CC"
              />
            </View>
            <View style={[styles.formGroup, { flex: 2 }]}>
              <Text style={styles.label}>Title (Optional)</Text>
              <TextInput
                style={styles.input}
                value={title}
                onChangeText={setTitle}
                placeholder="e.g. The Beginning"
                placeholderTextColor="#C7C7CC"
              />
            </View>
          </View>

          {/* Video URL */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Video Link</Text>
            <TextInput
              style={styles.input}
              value={videoUrl}
              onChangeText={setVideoUrl}
              placeholder="https://example.com/video.mp4"
              autoCapitalize="none"
              keyboardType="url"
              placeholderTextColor="#C7C7CC"
            />
            <Text style={styles.helperText}>
              Direct link to MP4 or HLS (.m3u8) file.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Anime Picker Modal */}
      <Modal
        visible={isAnimePickerVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setAnimePickerVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Anime</Text>
            <TouchableOpacity onPress={() => setAnimePickerVisible(false)}>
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

      {/* Season Picker Modal */}
      <Modal
        visible={isSeasonPickerVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSeasonPickerVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Season</Text>
            <TouchableOpacity onPress={() => setSeasonPickerVisible(false)}>
              <Text style={styles.modalClose}>Close</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={selectedAnime?.seasons || []}
            keyExtractor={item => item.id}
            renderItem={renderSeasonItem}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>No seasons found for this anime.</Text>
              </View>
            }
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
  row: {
    flexDirection: 'row',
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
  disabledSelector: {
    backgroundColor: '#E5E5EA',
    borderColor: '#E5E5EA',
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
  helperText: {
    marginTop: 8,
    fontSize: 12,
    color: '#8E8E93',
    marginLeft: 4,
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
  emptyState: {
    padding: 20,
    alignItems: 'center',
  },
  emptyStateText: {
    color: '#8E8E93',
    fontSize: 16,
  },
});
