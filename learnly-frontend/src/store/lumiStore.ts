import { create } from 'zustand';
import api from '../api/axios';
import type { LumiMessage, LumiSessionMeta, LumiChatResponse, Chapter, ModelStatus } from '../types';
import type { AxiosResponse } from 'axios';
import { useAuthStore } from './authStore';

// ══════════════════════════════════════
// LUMI STATE INTERFACE (guide.md §10)
// ══════════════════════════════════════
interface LumiState {
  sessions: LumiSessionMeta[];
  currentSessionId: string | null;
  messages: LumiMessage[];
  isLoading: boolean;
  isOffline: boolean;
  chapterContext: Chapter | null;
  localAIStatus: ModelStatus;
  localAIProgress: number;
  streamingMessage: string | null;

  // Actions
  startSession: (chapterId?: string) => Promise<void>;
  sendMessage: (text: string) => Promise<void>;
  loadSession: (sessionId: string) => Promise<void>;
  fetchSessions: (studentId: string) => Promise<void>;
  setChapterContext: (chapter: Chapter | null) => void;
  clearSession: () => void;
  initLocalAI: () => Promise<void>;
  downloadLocalModel: () => Promise<void>;
}

// ══════════════════════════════════════
// STORE IMPLEMENTATION
// ══════════════════════════════════════
export const useLumiStore = create<LumiState>((set, get) => ({
  sessions: [],
  currentSessionId: null,
  messages: [],
  isLoading: false,
  isOffline: !navigator.onLine,
  chapterContext: null,
  localAIStatus: 'idle',
  localAIProgress: 0,
  streamingMessage: null,

  // ─────────────────────────────────────
  // START SESSION — creates a new chat session
  // ─────────────────────────────────────
  startSession: async (chapterId) => {
    set({ isLoading: true, currentSessionId: null, messages: [] });
    
    // Sessions are managed on the backend, but we can clear local state
    // and let the first message create the session.
    if (chapterId) {
      // If we have a chapter context, we might want to fetch it if not provided
      // but usually it's passed from the UI.
    }
    
    set({ isLoading: false });
  },

  // ─────────────────────────────────────
  // SEND MESSAGE — core chat logic
  // ─────────────────────────────────────
  sendMessage: async (text) => {
    const student = useAuthStore.getState().student;
    const user = useAuthStore.getState().user;
    if (!student || !user) return;

    const { currentSessionId, messages, chapterContext } = get();
    const isOffline = !navigator.onLine;

    // 1. Add optimistic user message
    const userMessage: LumiMessage = {
      id: crypto.randomUUID(),
      role: 'student',
      content: text,
      timestamp: new Date().toISOString(),
      is_offline: isOffline,
    };

    set({ messages: [...messages, userMessage], isLoading: true });

    if (isOffline) {
      // 2a. Offline handling — try Local AI first
      const localInference = (await import('../lib/inferenceManager')).LocalInferenceManager.getInstance();
      
      try {
        if (get().localAIStatus === 'ready') {
          set({ streamingMessage: '' });
          
          const responseText = await localInference.generateResponse(text, student.tier || 'scholar', user.language);
          
          const localLumiMessage: LumiMessage = {
            id: crypto.randomUUID(),
            role: 'lumi',
            content: responseText,
            timestamp: new Date().toISOString(),
            is_offline: true,
          };

          set({
            messages: [...get().messages, localLumiMessage],
            streamingMessage: null,
            isLoading: false,
          });

          // Also queue the original message for syncing to DB once online
          const { useOfflineStore } = await import('./offlineStore');
          useOfflineStore.getState().queueMessage(currentSessionId, text, chapterContext?.id);
          
          return;
        }
      } catch (err) {
        console.warn('Local AI failed, falling back to simple offline queue:', err);
      }

      // Fallback to simple queuing if local AI is not ready or failed
      const { useOfflineStore } = await import('./offlineStore');
      useOfflineStore.getState().queueMessage(currentSessionId, text, chapterContext?.id);

      const offlineLumiResponse: LumiMessage = {
        id: crypto.randomUUID(),
        role: 'lumi',
        content: "I'm currently offline and my local brain isn't loaded yet. I've saved your message and will answer as soon as you're back online! 📶",
        timestamp: new Date().toISOString(),
        is_offline: true,
      };

      set({
        messages: [...get().messages, offlineLumiResponse],
        isLoading: false,
      });
      return;
    }

    try {
      // 2b. Online handling — call backend with a safety timeout
      const history = messages.map(m => ({
        role: m.role === 'student' ? 'user' : 'assistant',
        content: m.content
      }));

      // Create a timeout promise
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Lumi Response Timeout')), 15000)
      );

      const fetchPromise = api.post<LumiChatResponse>('/lumi/chat/', {
        message: text,
        history: history,
        session_id: currentSessionId,
        chapter_id: chapterContext?.id || null,
      });

      // Race the fetch against the timeout
      const response = await Promise.race([fetchPromise, timeoutPromise]) as AxiosResponse<LumiChatResponse>;

      // 3. Add Lumi response
      const lumiMessage: LumiMessage = {
        id: crypto.randomUUID(),
        role: 'lumi',
        content: response.data.response,
        timestamp: new Date().toISOString(),
        is_offline: response.data.is_offline,
      };

      set({
        messages: [...get().messages, lumiMessage],
        currentSessionId: response.data.session_id,
        isLoading: false,
      });

      return response.data.response;
    } catch (error) {
      console.error('Lumi Chat Error, using frontend fallback:', error);
      
      const fallbackResponse = "Namaste! I'm having a small connection hiccup with my primary brain, but I'm still here to help. What were you saying? I can still talk about your chapters and help you study! ✦";
      
      const fallbackLumiMessage: LumiMessage = {
        id: crypto.randomUUID(),
        role: 'lumi',
        content: fallbackResponse,
        timestamp: new Date().toISOString(),
        is_offline: true,
      };

      set({
        messages: [...get().messages, fallbackLumiMessage],
        isLoading: false,
      });

      return fallbackResponse;
    }
  },

  // ─────────────────────────────────────
  // LOAD SESSION — fetches messages for a session
  // ─────────────────────────────────────
  loadSession: async (sessionId) => {
    set({ isLoading: true });
    try {
      const response = await api.get<LumiMessage[]>(`/lumi/sessions/${sessionId}/messages`);
      set({
        currentSessionId: sessionId,
        messages: response.data,
        isLoading: false,
      });
    } catch (error) {
      console.error('Load Session Error:', error);
      set({ isLoading: false });
    }
  },

  // ─────────────────────────────────────
  // FETCH SESSIONS — list all sessions for student
  // ─────────────────────────────────────
  fetchSessions: async (studentId) => {
    set({ isLoading: true });
    try {
      const response = await api.get<LumiSessionMeta[]>(`/lumi/sessions/${studentId}`);
      set({ sessions: response.data, isLoading: false });
    } catch (error) {
      console.error('Fetch Sessions Error:', error);
      set({ isLoading: false });
    }
  },

  // ─────────────────────────────────────
  // UTILITIES
  // ─────────────────────────────────────
  setChapterContext: (chapter) => set({ chapterContext: chapter }),
  
  clearSession: () => set({
    currentSessionId: null,
    messages: [],
    chapterContext: null,
  }),

  initLocalAI: async () => {
    const localInference = (await import('../lib/inferenceManager')).LocalInferenceManager.getInstance();
    localInference.setOnProgress((state) => {
      set({ localAIStatus: state.status as any, localAIProgress: state.progress || 0 });
    });
    await localInference.initialize();
  },

  downloadLocalModel: async () => {
    // initialize actually triggers download if it doesn't exist
    await get().initLocalAI();
  },
}));
