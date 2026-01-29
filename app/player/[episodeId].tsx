import React, { useEffect, useRef, useState, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Dimensions, 
  ActivityIndicator,
  StatusBar,
  TouchableWithoutFeedback
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Video, ResizeMode, AVPlaybackStatus } from 'expo-av';
import * as ScreenOrientation from 'expo-screen-orientation';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAnimeStore } from '../../src/store/animeStore';
import { Episode } from '../../src/types';

export default function VideoPlayerScreen() {
  const { episodeId } = useLocalSearchParams<{ episodeId: string }>();
  const router = useRouter();
  const videoRef = useRef<Video>(null);
  const insets = useSafeAreaInsets();
  
  const episode = useAnimeStore(state => state.getEpisodeById(episodeId));
  const markWatched = useAnimeStore(state => state.markEpisodeWatched);
  
  const [status, setStatus] = useState<AVPlaybackStatus>({} as AVPlaybackStatus);
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initial Orientation Setup
  useEffect(() => {
    // Unlock orientation to allow landscape
    ScreenOrientation.unlockAsync();
    return () => {
      // Reset to portrait on exit
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
    };
  }, []);

  const toggleControls = useCallback(() => {
    if (showControls) {
      setShowControls(false);
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    } else {
      setShowControls(true);
      resetControlsTimeout();
    }
  }, [showControls]);

  const resetControlsTimeout = () => {
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      setShowControls(false);
    }, 4000);
  };

  useEffect(() => {
    resetControlsTimeout();
    return () => {
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    };
  }, []);

  const handleFullscreenToggle = async () => {
    if (isFullscreen) {
      await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
      setIsFullscreen(false);
    } else {
      await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
      setIsFullscreen(true);
    }
  };

  const handlePlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    setStatus(status);
    if (status.isLoaded) {
      if (status.didJustFinish) {
        setShowControls(true);
        if (episode) markWatched(episode.id, true);
      }
    }
  };

  const formatTime = (millis: number) => {
    if (!millis) return "00:00";
    const totalSeconds = millis / 1000;
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = Math.floor(totalSeconds % 60);
    return `${minutes < 10 ? '0' : ''}${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const seek = async (amount: number) => {
    if (status.isLoaded) {
      const newPosition = status.positionMillis + amount;
      await videoRef.current?.setPositionAsync(newPosition);
      resetControlsTimeout();
    }
  };

  if (!episode) {
    return (
      <View style={styles.container}>
        <Text style={{ color: 'white' }}>Episode not found</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={{ color: 'white' }}>Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false, statusBarHidden: true }} />
      <StatusBar hidden />
      
      <TouchableWithoutFeedback onPress={toggleControls}>
        <View style={styles.videoContainer}>
          <Video
            ref={videoRef}
            style={styles.video}
            source={{ uri: episode.videoUrl }}
            useNativeControls={false}
            resizeMode={ResizeMode.CONTAIN}
            isLooping={false}
            shouldPlay
            onPlaybackStatusUpdate={handlePlaybackStatusUpdate}
          />
          
          {/* Loading Indicator */}
          {status.isLoaded === false || status.isBuffering ? (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color="white" />
            </View>
          ) : null}

          {/* Custom Controls Overlay */}
          {showControls && (
            <View style={styles.controlsOverlay}>
              {/* Top Bar */}
              <LinearGradient
                colors={['rgba(0,0,0,0.7)', 'transparent']}
                style={[styles.topControls, { paddingTop: isFullscreen ? 20 : insets.top }]}
              >
                <TouchableOpacity onPress={() => router.back()} style={styles.iconButton}>
                  <Ionicons name="chevron-down" size={28} color="white" />
                </TouchableOpacity>
                <Text style={styles.episodeTitle} numberOfLines={1}>
                   Ep {episode.number}: {episode.title || 'Untitled'}
                </Text>
                <TouchableOpacity style={styles.iconButton}>
                  <Ionicons name="settings-outline" size={24} color="white" />
                </TouchableOpacity>
              </LinearGradient>

              {/* Center Controls */}
              <View style={styles.centerControls}>
                <TouchableOpacity 
                  style={styles.skipButton} 
                  onPress={() => seek(-10000)}
                >
                  <Ionicons name="play-skip-back" size={24} color="white" />
                  <Text style={styles.skipText}>-10s</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.playPauseButton} 
                  onPress={() => {
                     status.isLoaded && status.isPlaying 
                       ? videoRef.current?.pauseAsync() 
                       : videoRef.current?.playAsync();
                     resetControlsTimeout();
                  }}
                >
                  <Ionicons 
                    name={status.isLoaded && status.isPlaying ? "pause" : "play"} 
                    size={40} 
                    color="black" 
                  />
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.skipButton} 
                  onPress={() => seek(10000)}
                >
                  <Ionicons name="play-skip-forward" size={24} color="white" />
                  <Text style={styles.skipText}>+10s</Text>
                </TouchableOpacity>
              </View>

              {/* Bottom Controls */}
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.8)']}
                style={[styles.bottomControls, { paddingBottom: isFullscreen ? 20 : insets.bottom + 10 }]}
              >
                <View style={styles.timeContainer}>
                  <Text style={styles.timeText}>
                    {status.isLoaded ? formatTime(status.positionMillis) : "00:00"}
                  </Text>
                  {/* Simple Progress Bar Representation */}
                  <View style={styles.progressBarBackground}>
                    <View style={[
                      styles.progressBarFill, 
                      { width: status.isLoaded && status.durationMillis 
                          ? `${(status.positionMillis / status.durationMillis) * 100}%` 
                          : '0%' 
                      }
                    ]} />
                  </View>
                  <Text style={styles.timeText}>
                    {status.isLoaded && status.durationMillis ? formatTime(status.durationMillis) : "--:--"}
                  </Text>
                </View>

                <View style={styles.bottomActions}>
                   <TouchableOpacity onPress={handleFullscreenToggle} style={styles.iconButton}>
                      <Ionicons 
                        name={isFullscreen ? "contract" : "expand"} 
                        size={24} 
                        color="white" 
                      />
                   </TouchableOpacity>
                </View>
              </LinearGradient>
            </View>
          )}
        </View>
      </TouchableWithoutFeedback>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  videoContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'black',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  controlsOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  topControls: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  episodeTitle: {
    flex: 1,
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginHorizontal: 10,
    textAlign: 'center',
  },
  centerControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 40,
  },
  playPauseButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  skipButton: {
    alignItems: 'center',
  },
  skipText: {
    color: 'white',
    fontSize: 12,
    marginTop: 4,
  },
  bottomControls: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  timeText: {
    color: 'white',
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  progressBarBackground: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 2,
  },
  bottomActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  iconButton: {
    padding: 8,
  },
  backButton: {
    marginTop: 20,
    padding: 10,
  }
});