import api from './axios';
import { MOCK_QUIZZES } from './mockData';
import type { Quiz } from '../types';

export interface QuizSubmitResult {
  attempt_id: string | null;
  score: number;
  correct_count: number;
  total_count: number;
  results: {
    question: string;
    selected: number;
    correct: number;
    explanation: string;
    is_correct: boolean;
  }[];
  insight: string;
  passed: boolean;
  time_taken_seconds: number;
}

export const quizzesApi = {
  list: async (subject?: string): Promise<Quiz[]> => {
    try {
      const params = subject ? { subject } : {};
      const res = await api.get<Quiz[]>('/quizzes/', { params });
      return res.data.length > 0 ? res.data : MOCK_QUIZZES;
    } catch {
      return MOCK_QUIZZES;
    }
  },

  get: async (id: string): Promise<Quiz> => {
    try {
      const res = await api.get<Quiz>(`/quizzes/${id}/`);
      return res.data;
    } catch {
      return MOCK_QUIZZES.find(q => q.id === id) || MOCK_QUIZZES[0];
    }
  },

  generateAI: async (topic: string, subject: string, count: number, tier: string): Promise<any[]> => {
    const res = await api.post<any[]>('/quizzes/generate/ai/', { topic, subject, count, tier });
    return res.data;
  },

  create: async (quizData: Partial<Quiz>): Promise<Quiz> => {
    const res = await api.post<Quiz>('/quizzes/', quizData);
    return res.data;
  },

  submit: async (
    quizId: string,
    answers: number[],
    timeTakenSeconds: number,
  ): Promise<QuizSubmitResult> => {
    const res = await api.post<QuizSubmitResult>('/quizzes/submit/', {
      quiz_id: quizId,
      answers,
      time_taken_seconds: timeTakenSeconds,
    });
    return res.data;
  },
};
