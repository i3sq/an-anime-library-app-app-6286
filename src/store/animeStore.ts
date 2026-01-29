import { create } from 'zustand';
import { Anime, Season, Episode, AppSettings } from '../types';
import { storageService } from '../services/storage';
import { generateId, isVideoFinished } from '../utils/helpers';

interface AnimeState {
  animes: Anime[];
  settings: AppSettings;
  isLoading: boolean;
  initialized: boolean;
  
  // Actions
  loadData: () => Promise<void>;
  
  // Anime Actions
  addAnime: (name: string, description: string, coverImage: string) => Promise<void>;
  deleteAnime: (animeId: string) => Promise<void>;
  
  // Season Actions
  addSeason: (animeId: string, title: string) => Promise<void>;
  deleteSeason: (animeId: string, seasonId: string) => Promise<void>;
  
  // Episode Actions
  addEpisode: (
    animeId: string, 
    seasonId: string, 
    videoUrl: string, 
    number: number, 
    title?: string
  ) => Promise<void>;
  deleteEpisode: (animeId: string, seasonId: string, episodeId: string) => Promise<void>;
  
  // Player/Progress Actions
  updateEpisodeProgress: (
    animeId: string, 
    seasonId: string, 
    episodeId: string, 
    position: number, 
    duration: number
  ) => Promise<void>;
  
  // Settings Actions
  updateSettings: (newSettings: Partial<AppSettings>) => Promise<void>;
}

export const useAnimeStore = create<AnimeState>((set, get) => ({
  animes: [],
  settings: {
    theme: 'system',
    isRTL: true,
    autoPlayNext: true,
    defaultPlaybackSpeed: 1.0,
  },
  isLoading: false,
  initialized: false,

  loadData: async () => {
    set({ isLoading: true });
    try {
      const [animes, settings] = await Promise.all([
        storageService.getAnimes(),
        storageService.getSettings(),
      ]);
      set({ animes, settings, initialized: true });
    } catch (error) {
      console.error('Failed to load store data:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  addAnime: async (name, description, coverImage) => {
    const newAnime: Anime = {
      id: generateId(),
      name,
      description,
      coverImage,
      seasons: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updatedAnimes = [...get().animes, newAnime];
    set({ animes: updatedAnimes });
    await storageService.saveAnimes(updatedAnimes);
  },

  deleteAnime: async (animeId) => {
    const updatedAnimes = get().animes.filter((a) => a.id !== animeId);
    set({ animes: updatedAnimes });
    await storageService.saveAnimes(updatedAnimes);
  },

  addSeason: async (animeId, title) => {
    const { animes } = get();
    const animeIndex = animes.findIndex((a) => a.id === animeId);
    if (animeIndex === -1) return;

    const newSeason: Season = {
      id: generateId(),
      animeId,
      title,
      order: animes[animeIndex].seasons.length + 1,
      episodes: [],
      createdAt: new Date().toISOString(),
    };

    const updatedAnimes = [...animes];
    updatedAnimes[animeIndex] = {
      ...updatedAnimes[animeIndex],
      seasons: [...updatedAnimes[animeIndex].seasons, newSeason],
      updatedAt: new Date().toISOString(),
    };

    set({ animes: updatedAnimes });
    await storageService.saveAnimes(updatedAnimes);
  },

  deleteSeason: async (animeId, seasonId) => {
    const { animes } = get();
    const updatedAnimes = animes.map((anime) => {
      if (anime.id !== animeId) return anime;
      return {
        ...anime,
        seasons: anime.seasons.filter((s) => s.id !== seasonId),
      };
    });
    set({ animes: updatedAnimes });
    await storageService.saveAnimes(updatedAnimes);
  },

  addEpisode: async (animeId, seasonId, videoUrl, number, title) => {
    const { animes } = get();
    const animeIndex = animes.findIndex((a) => a.id === animeId);
    if (animeIndex === -1) return;

    const seasonIndex = animes[animeIndex].seasons.findIndex((s) => s.id === seasonId);
    if (seasonIndex === -1) return;

    const newEpisode: Episode = {
      id: generateId(),
      seasonId,
      animeId,
      number,
      title,
      videoUrl,
      isWatched: false,
      playbackPosition: 0,
      duration: 0,
      createdAt: new Date().toISOString(),
    };

    const updatedAnimes = [...animes];
    const updatedSeasons = [...updatedAnimes[animeIndex].seasons];
    
    updatedSeasons[seasonIndex] = {
      ...updatedSeasons[seasonIndex],
      episodes: [...updatedSeasons[seasonIndex].episodes, newEpisode],
    };

    updatedAnimes[animeIndex] = {
      ...updatedAnimes[animeIndex],
      seasons: updatedSeasons,
      updatedAt: new Date().toISOString(),
    };

    set({ animes: updatedAnimes });
    await storageService.saveAnimes(updatedAnimes);
  },

  deleteEpisode: async (animeId, seasonId, episodeId) => {
    const { animes } = get();
    const updatedAnimes = animes.map((anime) => {
      if (anime.id !== animeId) return anime;

      return {
        ...anime,
        seasons: anime.seasons.map((season) => {
          if (season.id !== seasonId) return season;
          return {
            ...season,
            episodes: season.episodes.filter((ep) => ep.id !== episodeId),
          };
        }),
      };
    });
    set({ animes: updatedAnimes });
    await storageService.saveAnimes(updatedAnimes);
  },

  updateEpisodeProgress: async (animeId, seasonId, episodeId, position, duration) => {
    const { animes } = get();
    const isWatched = isVideoFinished(position, duration);

    const updatedAnimes = animes.map((anime) => {
      if (anime.id !== animeId) return anime;

      return {
        ...anime,
        seasons: anime.seasons.map((season) => {
          if (season.id !== seasonId) return season;

          return {
            ...season,
            episodes: season.episodes.map((ep) => {
              if (ep.id !== episodeId) return ep;
              return {
                ...ep,
                playbackPosition: position,
                duration: duration,
                isWatched: ep.isWatched || isWatched,
              };
            }),
          };
        }),
      };
    });

    // We update state immediately for UI response
    set({ animes: updatedAnimes });
    
    // We might want to debounce this in a real app, but for now we await storage
    // To prevent blocking UI, we don't await the storage call in the UI thread, 
    // but inside this async function it's fine.
    await storageService.saveAnimes(updatedAnimes);
  },

  updateSettings: async (newSettings) => {
    const updatedSettings = { ...get().settings, ...newSettings };
    set({ settings: updatedSettings });
    await storageService.saveSettings(updatedSettings);
  },
}));
