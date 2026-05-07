import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Chapter, LumiChatResponse } from '../types';
import type { AxiosResponse } from 'axios';
import api from '../api/axios';
import { useAuthStore } from './authStore';


interface QueuedMessage {
  sessionId: string | null;
  text: string;
  timestamp: string;
  chapterId?: string | null;
}

interface OfflineState {
  queuedMessages: QueuedMessage[];
  offlineChapters: Chapter[];
  isSyncing: boolean;

  // Actions
  queueMessage: (sessionId: string | null, text: string, chapterId?: string | null) => void;
  syncMessages: () => Promise<void>;
  clearQueue: () => void;
  
  // Chapter Actions
  loadOfflineChapters: () => Promise<void>;
  downloadChapter: (chapter: Chapter) => Promise<void>;
  removeOfflineChapter: (chapterId: string) => Promise<void>;
}

export const useOfflineStore = create<OfflineState>()(
  persist(
    (set, get) => ({
      queuedMessages: [],
      offlineChapters: [],
      isSyncing: false,

      queueMessage: (sessionId, text, chapterId = null) => {
        const newMessage: QueuedMessage = {
          sessionId,
          text,
          timestamp: new Date().toISOString(),
          chapterId,
        };
        set({ queuedMessages: [...get().queuedMessages, newMessage] });
      },

      syncMessages: async () => {
        const { queuedMessages, isSyncing } = get();
        if (isSyncing || queuedMessages.length === 0) return;

        const student = useAuthStore.getState().student;
        const user = useAuthStore.getState().user;
        if (!student || !user) return;

        set({ isSyncing: true });

        const queue = [...queuedMessages];
        let currentSessionId: string | null = null;
        
        try {
          while (queue.length > 0) {
            const msg = queue[0];
            
            // Use the session ID from the previous message in this batch if it was null
            const sessionIdToUse: string | null = msg.sessionId || currentSessionId;

            const response: AxiosResponse<LumiChatResponse> = await api.post<LumiChatResponse>('/lumi/chat', {
              session_id: sessionIdToUse,
              message: msg.text,
              student_id: student.id,
              tier: student.tier || 'scholar',
              language: user.language,
              chapter_id: msg.chapterId || null,
            });

            // Update currentSessionId if the backend returned one
            if (response.data.session_id) {
              currentSessionId = response.data.session_id;
            }
            
            queue.shift();
            // Update the store after each successful send
            set({ queuedMessages: [...queue] });
          }
          set({ isSyncing: false });
        } catch (error) {
          console.error('Offline Sync Error:', error);
          set({ isSyncing: false });
        }
      },

      downloadChapter: async (chapter: Chapter) => {
        const { OfflineStorageService } = await import('../services/offlineStorage');
        const storage = OfflineStorageService.getInstance();
        await storage.downloadAudiobook(chapter);
        await get().loadOfflineChapters();
      },

      clearQueue: () => set({ queuedMessages: [] }),

      loadOfflineChapters: async () => {
        const storage = (await import('../services/offlineStorage')).OfflineStorageService.getInstance();
        const chapters = await storage.getAllChapters();
        set({ offlineChapters: chapters });
      },

      removeOfflineChapter: async (chapterId) => {
        const storage = (await import('../services/offlineStorage')).OfflineStorageService.getInstance();
        await storage.deleteChapter(chapterId);
        await get().loadOfflineChapters();
      },
    }),
    {
      name: 'learnly-offline-storage',
    }
  )
);
