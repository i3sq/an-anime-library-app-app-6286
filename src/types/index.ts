export interface Episode {
  id: string;
  seasonId: string;
  animeId: string;
  number: number;
  title?: string;
  videoUrl: string;
  thumbnailUrl?: string;
  isWatched: boolean;
  playbackPosition: number; // in milliseconds
  duration: number; // in milliseconds
  createdAt: string;
}

export interface Season {
  id: string;
  animeId: string;
  title: string;
  order: number;
  episodes: Episode[];
  createdAt: string;
}

export interface Anime {
  id: string;
  name: string;
  description: string; // Arabic description
  coverImage: string;
  seasons: Season[];
  createdAt: string;
  updatedAt: string;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export interface AppSettings {
  theme: ThemeMode;
  isRTL: boolean;
  autoPlayNext: boolean;
  defaultPlaybackSpeed: number;
}

export type RootStackParamList = {
  Home: undefined;
  AnimeDetails: { animeId: string };
  VideoPlayer: {
    animeId: string;
    seasonId: string;
    episodeId: string;
  };
  Settings: undefined;
  // Creation Flows
  AddAnime: undefined;
  AddSeason: { animeId?: string };
  AddEpisode: { animeId?: string; seasonId?: string };
};

export interface VideoPlayerState {
  isPlaying: boolean;
  position: number;
  duration: number;
  isBuffering: boolean;
  isFullscreen: boolean;
  controlsVisible: boolean;
}
