import { create } from 'zustand';
import api from '../api/axios';
import type { SubjectProgress, ProgressSummary, DSATopicProgress } from '../types';

// ══════════════════════════════════════
// PROGRESS STATE INTERFACE (guide.md §10)
// ══════════════════════════════════════
interface ProgressState {
  streakDays: number;
  chaptersThisWeek: number;
  quizAverage: number;
  subjectProgress: SubjectProgress[];
  dsaProgress: DSATopicProgress[];
  totalXP: number;
  gardenLevel: number;
  isLoading: boolean;


  // Actions
  fetchSummary: (studentId: string) => Promise<void>;
  addXP: (amount: number) => Promise<void>;
  recordDSASolution: (topic: string, xp: number) => Promise<void>;
}


// ══════════════════════════════════════
// STORE IMPLEMENTATION
// ══════════════════════════════════════
export const useProgressStore = create<ProgressState>((set) => ({
  streakDays: 0,
  chaptersThisWeek: 0,
  quizAverage: 0,
  subjectProgress: [],
  dsaProgress: [],
  totalXP: 0,
  gardenLevel: 1,
  isLoading: false,

  // ─────────────────────────────────────
  // FETCH SUMMARY — hydrates progress dashboard
  // ─────────────────────────────────────
  fetchSummary: async (studentId) => {
    set({ isLoading: true });
    try {
      const response = await api.get<ProgressSummary>(`/progress/${studentId}/summary`);
      set({
        streakDays: response.data.streak_days,
        chaptersThisWeek: response.data.chapters_this_week,
        quizAverage: response.data.quiz_average,
        subjectProgress: response.data.subject_progress,
        totalXP: (response.data as any).total_xp || 0,
        gardenLevel: Math.floor(((response.data as any).total_xp || 0) / 1000) + 1,
        isLoading: false,
      });
    } catch (error) {
      console.error('Fetch Progress Summary Error:', error);
      set({ isLoading: false });
    }
  },

  addXP: async (amount) => {
    // For local only / fallback
    set(state => ({ 
      totalXP: state.totalXP + amount,
      gardenLevel: Math.floor((state.totalXP + amount) / 1000) + 1
    }));
    
    try {
      await api.post(`/progress/event`, {
        event_type: 'xp_earned',
        metadata: { amount }
      });
    } catch (error) {
      console.error('Add XP Error:', error);
    }
  },

  recordDSASolution: async (topic, xp) => {
    // Optimistic UI update
    set(state => {
      const existing = state.dsaProgress.find(p => p.topic === topic);
      const updated = existing 
        ? state.dsaProgress.map(p => p.topic === topic ? { ...p, completed_count: p.completed_count + 1 } : p)
        : [...state.dsaProgress, { topic, completed_count: 1, total_count: 50, last_practiced: new Date().toISOString() }];
      
      return { dsaProgress: updated, totalXP: state.totalXP + xp };
    });

    // In a real app, this would also hit an API
    try {
      await api.post('/builder/dsa/solve', { topic, xp });
    } catch (e) {
      console.error('Failed to sync DSA progress', e);
    }
  },
}));

