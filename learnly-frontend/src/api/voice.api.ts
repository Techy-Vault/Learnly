import api from './axios';

export const voiceApi = {
  stt: async (audioBlob: Blob, language: string = 'en-IN'): Promise<{ transcript: string }> => {
    const formData = new FormData();
    formData.append('audio', audioBlob, 'recording.webm');
    formData.append('language', language);
    
    const res = await api.post('/voice/stt', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  },

  tts: async (text: string, speaker: string = 'meera', language: string = 'en-IN'): Promise<Blob> => {
    const res = await api.post('/voice/tts', {
      text,
      speaker,
      language
    }, {
      responseType: 'blob'
    });
    return res.data;
  }
};
