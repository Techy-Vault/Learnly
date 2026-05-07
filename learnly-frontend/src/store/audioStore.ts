import { create } from 'zustand';
import type { Chapter } from '../types';
import { OfflineStorageService } from '../services/offlineStorage';

interface AudioState {
  currentChapter: Chapter | null;
  isPlaying: boolean;
  audioUrl: string | null;
  isLoading: boolean;
  
  // Actions
  playChapter: (chapter: Chapter) => Promise<void>;
  pause: () => void;
  resume: () => void;
  stop: () => void;
}

export const useAudioStore = create<AudioState>((set, get) => ({
  currentChapter: null,
  isPlaying: false,
  audioUrl: null,
  isLoading: false,

  playChapter: async (chapter: Chapter) => {
    set({ isLoading: true, currentChapter: chapter });
    
    try {
      const storage = OfflineStorageService.getInstance();
      // Check if we have it offline
      let url = await storage.getAudioUrl(chapter.id);
      
      // If not offline, use the remote URL
      if (!url) {
        url = chapter.audio_url;
      }
      
      if (!url) {
        throw new Error("No audio URL available for this chapter");
      }

      set({ audioUrl: url, isPlaying: true, isLoading: false });
    } catch (error) {
      console.error("Failed to play audio:", error);
      set({ isLoading: false, isPlaying: false });
    }
  },

  pause: () => set({ isPlaying: false }),
  
  resume: () => {
    if (get().audioUrl) {
      set({ isPlaying: true });
    }
  },

  stop: () => set({ currentChapter: null, audioUrl: null, isPlaying: false }),
}));
