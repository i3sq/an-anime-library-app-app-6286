import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  TouchableWithoutFeedback,
  PanResponder,
  Platform,
  StatusBar,
} from 'react-native';
import { Video, ResizeMode, AVPlaybackStatus } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ScreenOrientation from 'expo-screen-orientation';

interface VideoPlayerProps {
  videoUrl: string;
  initialPosition?: number;
  onClose: () => void;
  onNextEpisode?: () => void;
  onPrevEpisode?: () => void;
  onPlaybackStatusUpdate?: (status: AVPlaybackStatus) => void;
  animeTitle?: string;
  episodeTitle?: string;
}

// --- Custom Slider Component ---
interface CustomSliderProps {
  value: number; // 0 to 1
  onValueChange: (val: number) => void;
  onSlidingStart: () => void;
  onSlidingComplete: (val: number) => void;
  duration: number; // in ms
  position: number; // in ms
}

const CustomSlider: React.FC<CustomSliderProps> = ({
  value,
  onValueChange,
  onSlidingStart,
  onSlidingComplete,
  duration,
  position,
}) => {
  const [sliderWidth, setSliderWidth] = useState(0);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        onSlidingStart();
      },
      onPanResponderMove: (_, gestureState) => {
        if (sliderWidth > 0) {
          const newProgress = Math.max(0, Math.min(1, gestureState.moveX / sliderWidth));
          onValueChange(newProgress);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
         if (sliderWidth > 0) {
           const newProgress = Math.max(0, Math.min(1, gestureState.moveX / sliderWidth));
           onSlidingComplete(newProgress);
         }
      },
    })
  ).current;

  const formatTime = (ms: number) => {
    if (ms < 0) ms = 0;
    const totalSeconds = Math.floor(ms / 1000);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <View style={sliderStyles.container}>
      <Text style={sliderStyles.timeText}>{formatTime(position)}</Text>
      <View
        style={sliderStyles.trackContainer}
        onLayout={(e) => setSliderWidth(e.nativeEvent.layout.width)}
        {...panResponder.panHandlers}
      >
        <View style={sliderStyles.trackBase} />
        <View style={[sliderStyles.trackFill, { width: `${value * 100}%` }]} />
        <View style={[sliderStyles.thumb, { left: `${value * 100}%` }]} />
      </View>
      <Text style={sliderStyles.timeText}>{formatTime(duration)}</Text>
    </View>
  );
};

const sliderStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 40,
  },
  trackContainer: {
    flex: 1,
    height: 40,
    justifyContent: 'center',
    marginHorizontal: 10,
  },
  trackBase: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 2,
  },
  trackFill: {
    position: 'absolute',
    height: 4,
    backgroundColor: '#007AFF',
    borderRadius: 2,
  },
  thumb: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#FFFFFF',
    marginLeft: -7, // center thumb
  },
  timeText: {
    color: '#FFF',
    fontSize: 12,
    fontVariant: ['tabular-nums'],
    minWidth: 40,
    textAlign: 'center',
  },
});

// --- Main Video Player Component ---

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  videoUrl,
  initialPosition = 0,
  onClose,
  onNextEpisode,
  onPrevEpisode,
  onPlaybackStatusUpdate,
  animeTitle,
  episodeTitle,
}) => {
  const videoRef = useRef<Video>(null);
  const [status, setStatus] = useState<AVPlaybackStatus | null>(null);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [isBuffering, setIsBuffering] = useState(true);
  const [isLandscape, setIsLandscape] = useState(false);
  const [seeking, setSeeking] = useState(false);
  const [sliderValue, setSliderValue] = useState(0);
  
  const controlsTimeout = useRef<NodeJS.Timeout | null>(null);

  // Auto hide controls
  const resetControlsTimeout = useCallback(() => {
    if (controlsTimeout.current) clearTimeout(controlsTimeout.current);
    setControlsVisible(true);
    if (!status || !('isPlaying' in status) || !status.isPlaying) return;
    
    controlsTimeout.current = setTimeout(() => {
      setControlsVisible(false);
    }, 3000);
  }, [status]);

  useEffect(() => {
    return () => {
      if (controlsTimeout.current) clearTimeout(controlsTimeout.current);
      ScreenOrientation.unlockAsync();
    };
  }, []);

  const togglePlayPause = async () => {
    if (!videoRef.current) return;
    if (status && 'isPlaying' in status && status.isPlaying) {
      await videoRef.current.pauseAsync();
    } else {
      await videoRef.current.playAsync();
    }
    resetControlsTimeout();
  };

  const toggleFullscreen = async () => {
    if (isLandscape) {
      await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
      setIsLandscape(false);
    } else {
      await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
      setIsLandscape(true);
    }
  };

  const handlePlaybackStatusUpdate = (newStatus: AVPlaybackStatus) => {
    setStatus(newStatus);
    if (onPlaybackStatusUpdate) onPlaybackStatusUpdate(newStatus);

    if (!newStatus.isLoaded) {
      if (newStatus.error) {
        console.error(`Encountered a fatal error during playback: ${newStatus.error}`);
      }
    } else {
      setIsBuffering(newStatus.isBuffering);
      
      // Sync slider if not seeking manually
      if (!seeking) {
        const duration = newStatus.durationMillis || 1;
        const position = newStatus.positionMillis;
        setSliderValue(position / duration);
      }
    }
  };

  const handleSeekStart = () => {
    setSeeking(true);
    if (controlsTimeout.current) clearTimeout(controlsTimeout.current);
  };

  const handleSeekComplete = async (value: number) => {
    if (videoRef.current && status && 'durationMillis' in status && status.durationMillis) {
      const newPos = value * status.durationMillis;
      await videoRef.current.setPositionAsync(newPos);
    }
    setSeeking(false);
    resetControlsTimeout();
  };

  const handleSliderChange = (value: number) => {
    setSliderValue(value);
  };

  // Calculate current times for slider
  let currentPos = 0;
  let totalDur = 0;
  if (status && 'positionMillis' in status) {
    currentPos = seeking && status.durationMillis ? sliderValue * status.durationMillis : status.positionMillis;
    totalDur = status.durationMillis || 0;
  }

  return (
    <View style={styles.container}>
      <StatusBar hidden={isLandscape} />
      <TouchableWithoutFeedback onPress={resetControlsTimeout}>
        <View style={styles.videoWrapper}>
          <Video
            ref={videoRef}
            source={{ uri: videoUrl }}
            style={styles.video}
            resizeMode={ResizeMode.CONTAIN}
            shouldPlay
            positionMillis={initialPosition}
            onPlaybackStatusUpdate={handlePlaybackStatusUpdate}
            useNativeControls={false}
          />
          
          {/* Buffering Indicator */}
          {isBuffering && (
            <View style={styles.centerOverlay}>
              <ActivityIndicator size="large" color="#FFF" />
            </View>
          )}

          {/* Controls Overlay */}
          {controlsVisible && (
            <View style={styles.overlayContainer}>
              {/* Top Bar */}
              <LinearGradient
                colors={['rgba(0,0,0,0.8)', 'transparent']}
                style={styles.topControls}
              >
                <TouchableOpacity onPress={onClose} style={styles.iconButton}>
                  <Ionicons name="chevron-down" size={28} color="#FFF" />
                </TouchableOpacity>
                <View style={styles.titleContainer}>
                  {animeTitle && <Text style={styles.animeTitle}>{animeTitle}</Text>}
                  {episodeTitle && <Text style={styles.episodeTitle}>{episodeTitle}</Text>}
                </View>
                <View style={styles.iconButton} />{/* Spacer */}
              </LinearGradient>

              {/* Center Controls */}
              <View style={styles.centerControls}>
                <TouchableOpacity 
                  onPress={onPrevEpisode} 
                  disabled={!onPrevEpisode}
                  style={[styles.ctrlBtn, !onPrevEpisode && styles.disabledBtn]}
                >
                  <Ionicons name="play-skip-back" size={32} color={onPrevEpisode ? "#FFF" : "rgba(255,255,255,0.3)"} />
                </TouchableOpacity>

                <TouchableOpacity onPress={togglePlayPause} style={styles.playPauseBtn}>
                  <Ionicons 
                    name={status && 'isPlaying' in status && status.isPlaying ? "pause" : "play"} 
                    size={40} 
                    color="#FFF" 
                  />
                </TouchableOpacity>

                <TouchableOpacity 
                  onPress={onNextEpisode} 
                  disabled={!onNextEpisode}
                  style={[styles.ctrlBtn, !onNextEpisode && styles.disabledBtn]}
                >
                  <Ionicons name="play-skip-forward" size={32} color={onNextEpisode ? "#FFF" : "rgba(255,255,255,0.3)"} />
                </TouchableOpacity>
              </View>

              {/* Bottom Bar */}
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.8)']}
                style={styles.bottomControls}
              >
                 <CustomSlider
                    value={sliderValue}
                    onValueChange={handleSliderChange}
                    onSlidingStart={handleSeekStart}
                    onSlidingComplete={handleSeekComplete}
                    duration={totalDur}
                    position={currentPos}
                 />
                 <View style={styles.bottomActions}>
                    <TouchableOpacity onPress={toggleFullscreen} style={styles.iconButton}>
                      <Ionicons name={isLandscape ? "contract" : "expand"} size={24} color="#FFF" />
                    </TouchableOpacity>
                 </View>
              </LinearGradient>
            </View>
          )}
        </View>
      </TouchableWithoutFeedback>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  videoWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  centerOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 5,
  },
  overlayContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
    zIndex: 10,
  },
  topControls: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 40 : 20,
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  animeTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  episodeTitle: {
    color: '#DDD',
    fontSize: 14,
    textAlign: 'center',
  },
  iconButton: {
    padding: 8,
  },
  centerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 40,
  },
  ctrlBtn: {
    padding: 10,
  },
  disabledBtn: {
    opacity: 0.5,
  },
  playPauseBtn: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  bottomControls: {
    paddingTop: 20,
    paddingBottom: Platform.OS === 'ios' ? 30 : 20,
  },
  bottomActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
  },
});
