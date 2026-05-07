import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface InterviewMessage {
  role: 'interviewer' | 'candidate';
  text: string;
  timestamp: number;
}

export interface InterviewSession {
  id: string;
  type: string; // 'technical' | 'hr' | 'behavioral'
  status: 'preparing' | 'ongoing' | 'completed';
  messages: InterviewMessage[];
  score?: {
    overall: number;
    communication: number;
    technical: number;
    confidence: number;
  };
  feedback?: string;
  weakAreas?: string[];
  fillerWords?: Record<string, number>;
  startedAt: number;
  endedAt?: number;
}

interface InterviewState {
  currentSession: InterviewSession | null;
  isWebcamActive: boolean;
  isMicActive: boolean;
  
  // Actions
  startSession: (type: string) => void;
  endSession: () => void;
  addMessage: (role: 'interviewer' | 'candidate', text: string) => void;
  setWebcamActive: (active: boolean) => void;
  setMicActive: (active: boolean) => void;
  updateScore: (score: InterviewSession['score']) => void;
  resetSession: () => void;
}

export const useInterviewStore = create<InterviewState>()(
  persist(
    (set) => ({
      currentSession: null,
      isWebcamActive: false,
      isMicActive: false,

      startSession: (type) => set({
        currentSession: {
          id: crypto.randomUUID(),
          type,
          status: 'ongoing',
          messages: [],
          startedAt: Date.now(),
        }
      }),

      endSession: () => set((state) => ({
        currentSession: state.currentSession 
          ? { ...state.currentSession, status: 'completed', endedAt: Date.now() }
          : null
      })),

      addMessage: (role, text) => set((state) => ({
        currentSession: state.currentSession 
          ? {
              ...state.currentSession,
              messages: [...state.currentSession.messages, { role, text, timestamp: Date.now() }]
            }
          : null
      })),

      setWebcamActive: (active) => set({ isWebcamActive: active }),
      setMicActive: (active) => set({ isMicActive: active }),

      updateScore: (score) => set((state) => ({
        currentSession: state.currentSession 
          ? { ...state.currentSession, score }
          : null
      })),

      resetSession: () => set({ currentSession: null, isWebcamActive: false, isMicActive: false }),
    }),
    {
      name: 'learnly-interview-store',
      partialize: (state) => ({ currentSession: state.currentSession }),
    }
  )
);
