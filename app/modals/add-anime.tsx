import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { v4 as uuidv4 } from 'uuid';
import { useAnimeStore } from '../../src/store/useAnimeStore';
import { Anime } from '../../src/types';

export default function AddAnimeScreen() {
  const navigation = useNavigation();
  const { addAnime } = useAnimeStore();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [isLoadingImage, setIsLoadingImage] = useState(false);

  const isValid = name.trim().length > 0 && coverImage.trim().length > 0;

  const handleSave = () => {
    if (!isValid) return;

    const newAnime: Anime = {
      id: uuidv4(),
      name: name.trim(),
      description: description.trim(),
      coverImage: coverImage.trim(),
      seasons: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addAnime(newAnime);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
          <Text style={styles.headerBtnText}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Anime</Text>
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

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Cover Image Preview */}
          <View style={styles.imagePreviewContainer}>
            {coverImage ? (
              <>
                <Image
                  source={{ uri: coverImage }}
                  style={styles.imagePreview}
                  onLoadStart={() => setIsLoadingImage(true)}
                  onLoadEnd={() => setIsLoadingImage(false)}
                />
                {isLoadingImage && (
                  <View style={styles.loadingOverlay}>
                    <ActivityIndicator color="#007AFF" />
                  </View>
                )}
              </>
            ) : (
              <View style={styles.placeholderImage}>
                <Ionicons name="image-outline" size={48} color="#C7C7CC" />
                <Text style={styles.placeholderText}>No Image</Text>
              </View>
            )}
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Anime Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. One Piece"
              value={name}
              onChangeText={setName}
              placeholderTextColor="#C7C7CC"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Arabic Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="وصف الانمي..."
              value={description}
              onChangeText={setDescription}
              multiline
              textAlign="right"
              placeholderTextColor="#C7C7CC"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Cover Image URL</Text>
            <TextInput
              style={styles.input}
              placeholder="https://example.com/image.jpg"
              value={coverImage}
              onChangeText={setCoverImage}
              autoCapitalize="none"
              keyboardType="url"
              placeholderTextColor="#C7C7CC"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
    color: '#000000',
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
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  imagePreviewContainer: {
    alignSelf: 'center',
    width: 140,
    height: 200,
    borderRadius: 12,
    backgroundColor: '#E5E5EA',
    marginBottom: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderImage: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    marginTop: 8,
    color: '#8E8E93',
    fontSize: 13,
  },
  formGroup: {
    marginBottom: 20,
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
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
});
