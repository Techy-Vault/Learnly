import api from './axios';

export const lumiApi = {
  chat: async (message: string, history: any[] = [], chapterId?: string) => {
    const response = await api.post('/lumi/chat/', { message, history, chapter_id: chapterId });
    return response.data;
  },
  getHistory: async () => {
    const response = await api.get('/lumi/history/');
    return response.data;
  },
  clearSession: async () => {
    const response = await api.delete('/lumi/session/');
    return response.data;
  }
};
