import api from './axios';
import type { Chapter, ChapterStatusResponse } from '../types';
import { MOCK_CHAPTERS } from './mockData';

export const chaptersApi = {
  upload: async (files: File[], subject: string, title: string, language: string): Promise<{ chapter_id: string }> => {
    const formData = new FormData();
    files.forEach((file) => formData.append('file', file));
    formData.append('subject', subject);
    formData.append('title', title);
    formData.append('language', language);

    const response = await api.post('/chapters/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getAll: async (): Promise<Chapter[]> => {
    try {
      const response = await api.get('/chapters/');
      return response.data.length > 0 ? response.data : MOCK_CHAPTERS;
    } catch {
      return MOCK_CHAPTERS;
    }
  },

  getById: async (id: string): Promise<Chapter> => {
    try {
      const response = await api.get(`/chapters/${id}/`);
      return response.data;
    } catch {
      return MOCK_CHAPTERS.find(c => c.id === id) || MOCK_CHAPTERS[0];
    }
  },

  getStatus: async (id: string): Promise<ChapterStatusResponse> => {
    const response = await api.get(`/chapters/${id}/status/`);
    return response.data;
  },
};
