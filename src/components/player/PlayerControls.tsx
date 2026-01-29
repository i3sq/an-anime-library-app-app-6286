import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  PanResponder,
  Dimensions,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { VideoPlayerState } from '../../types';

interface PlayerControlsProps extends VideoPlayerState {
  title: string;
  onPlayPause: () => void;
  onSeek: (position: number) => void;
  onToggleFullscreen: () => void;
  onBack: () => void;
  onForward: () => void;
  onRewind: () => void;
  loading?: boolean;
}

const formatTime = (millis: number) => {
  if (millis < 0) return '00:00';
  const totalSeconds = Math.floor(millis / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes < 10 ? '0' : ''}${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
};

export const PlayerControls: React.FC<PlayerControlsProps> = ({
  isPlaying,
  position,
  duration,
  isBuffering,
  isFullscreen,
  controlsVisible,
  title,
  onPlayPause,
  onSeek,
  onToggleFullscreen,
  onBack,
  onForward,
  onRewind,
  loading = false,
}) => {
  const [isSeeking, setIsSeeking] = useState(false);
  const [seekValue, setSeekValue] = useState(0);
  const opacityAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(opacityAnim, {
      toValue: controlsVisible ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [controlsVisible]);

  useEffect(() => {
    if (!isSeeking) {
      setSeekValue(position);
    }
  }, [position, isSeeking]);

  const progressBarWidth = useRef(0);
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        setIsSeeking(true);
        updateSeek(evt.nativeEvent.locationX);
      },
      onPanResponderMove: (evt) => {
        updateSeek(evt.nativeEvent.locationX);
      },
      onPanResponderRelease: (evt) => {
        const x = evt.nativeEvent.locationX;
        const width = progressBarWidth.current;
        if (width > 0) {
          const percentage = Math.max(0, Math.min(1, x / width));
          onSeek(percentage * duration);
        }
        setIsSeeking(false);
      },
    })
  ).current;

  const updateSeek = (x: number) => {
    const width = progressBarWidth.current;
    if (width > 0) {
      const percentage = Math.max(0, Math.min(1, x / width));
      setSeekValue(percentage * duration);
    }
  };

  const progressPercent = duration > 0 ? Math.max(0, Math.min(100, (seekValue / duration) * 100)) : 0;

  if (!controlsVisible && !loading && !isBuffering) return null;

  return (
    <Animated.View 
      style={[styles.container, { opacity: opacityAnim }]} 
      pointerEvents={controlsVisible ? 'auto' : 'none'}
    >
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBack} style={styles.iconButton}>
          <Ionicons name="arrow-back" size={28} color="white" />
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        <View style={styles.placeholderIcon} />
      </View>

      {/* Center Controls */}
      <View style={styles.centerControls}>
        {(loading || isBuffering) ? (
          <ActivityIndicator size="large" color="#ffffff" />
        ) : (
          <View style={styles.controlsRow}>
            <TouchableOpacity onPress={onRewind} style={styles.secondaryControl}>
              <Ionicons name="play-back" size={32} color="white" />
              <Text style={styles.seekText}>10s</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={onPlayPause} style={styles.primaryControl}>
              <Ionicons name={isPlaying ? "pause" : "play"} size={50} color="white" />
            </TouchableOpacity>

            <TouchableOpacity onPress={onForward} style={styles.secondaryControl}>
              <Ionicons name="play-forward" size={32} color="white" />
              <Text style={styles.seekText}>10s</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.timeContainer}>
          <Text style={styles.timeText}>{formatTime(seekValue)}</Text>
        </View>

        <View 
          style={styles.progressBarContainer}
          onLayout={(e) => progressBarWidth.current = e.nativeEvent.layout.width}
          {...panResponder.panHandlers}
        >
          <View style={styles.progressBarTrack} />
          <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
          <View style={[styles.progressBarKnob, { left: `${progressPercent}%` }]} />
        </View>

        <View style={styles.timeContainer}>
          <Text style={styles.timeText}>{formatTime(duration)}</Text>
        </View>

        <TouchableOpacity onPress={onToggleFullscreen} style={styles.iconButton}>
          <Ionicons name={isFullscreen ? "contract" : "expand"} size={24} color="white" />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 40 : 20,
    paddingHorizontal: 16,
  },
  title: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 10,
  },
  iconButton: {
    padding: 8,
  },
  placeholderIcon: {
    width: 44,
  },
  centerControls: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 40,
  },
  primaryControl: {
    padding: 10,
  },
  secondaryControl: {
    alignItems: 'center',
    padding: 10,
  },
  seekText: {
    color: 'white',
    fontSize: 10,
    marginTop: 2,
    fontWeight: '600',
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 30 : 20,
    paddingHorizontal: 16,
    gap: 10,
  },
  timeContainer: {
    minWidth: 45,
  },
  timeText: {
    color: 'white',
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  progressBarContainer: {
    flex: 1,
    height: 30,
    justifyContent: 'center',
  },
  progressBarTrack: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
  },
  progressBarFill: {
    height: 4,
    backgroundColor: '#3498db',
    borderRadius: 2,
    position: 'absolute',
    left: 0,
  },
  progressBarKnob: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'white',
    position: 'absolute',
    top: 9,
    marginLeft: -6,
  },
});