import api from './axios';

export interface YouTubeVideo {
  id: string;
  title: string;
  thumbnail: string;
  channel: string;
}

export const youtubeApi = {
  search: async (query: string): Promise<YouTubeVideo[]> => {
    const response = await api.get('/youtube/search/', {
      params: { q: query }
    });
    return response.data;
  }
};
