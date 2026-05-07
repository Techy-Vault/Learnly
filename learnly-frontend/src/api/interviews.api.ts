import api from './axios';
import type { InterviewSession } from '../types';

export const interviewsApi = {
  createSession: async (type: string): Promise<InterviewSession> => {
    try {
      const response = await api.post('/builder/interviews', { type });
      return response.data;
    } catch (err) {
      console.warn('[Learnly] Falling back to mock interview session');
      return {
        id: `mock-${Date.now()}`,
        student_id: 'demo-student',
        type: type as any,
        transcript: [],
        score: { overall: 0, technical: 0, communication: 0, confidence: 0 },
        feedback: '',
        weak_areas: [],
        created_at: new Date().toISOString()
      };
    }
  },

  getSession: async (sessionId: string): Promise<InterviewSession> => {
    try {
      const response = await api.get(`/builder/interviews/${sessionId}`);
      return response.data;
    } catch (err) {
      console.warn('[Learnly] Falling back to mock interview results');
      return {
        id: sessionId,
        student_id: 'demo-student',
        type: 'technical',
        transcript: [
          { role: 'interviewer', text: 'Explain the difference between a process and a thread.', timestamp: '00:05' },
          { role: 'candidate', text: 'A process is an independent execution unit, while a thread is a subset of a process sharing memory.', timestamp: '00:45' }
        ],
        score: {
          overall: 82,
          technical: 88,
          communication: 75,
          confidence: 84
        },
        feedback: "Great technical depth! Your explanation of memory sharing was spot on. To improve, try to reduce 'um' filler words and vary your tone to sound more engaged.",
        weak_areas: ['Communication Pacing', 'Depth in System Design'],
        created_at: new Date().toISOString()
      };
    }
  },

  submitTranscript: async (sessionId: string, transcript: any[]): Promise<InterviewSession> => {
    try {
      const response = await api.post(`/builder/interviews/${sessionId}/score`, { transcript });
      return response.data;
    } catch (err) {
      return interviewsApi.getSession(sessionId);
    }
  },
};
