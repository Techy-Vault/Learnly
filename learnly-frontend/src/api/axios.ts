import axios from 'axios';
import { supabase } from './supabase';
import { useAuthStore } from '../store/authStore';
import { useToastStore } from '../store/toastStore';

// ══════════════════════════════════════
// AXIOS INSTANCE
// ══════════════════════════════════════
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api/v1',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─────────────────────────────────────
api.interceptors.request.use(async (config) => {
  try {
    // 1. FAST PATH: Check if we're in demo mode first (Zero Latency)
    const user = useAuthStore.getState().user;
    if (user?.email?.endsWith('@learnly.dev')) {
      config.headers.Authorization = `Bearer demo-token:${user.email}`;
      return config;
    }

    // 2. SLOW PATH: Try to get real Supabase session
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) {
      config.headers.Authorization = `Bearer ${session.access_token}`;
    }
  } catch (error) {
    console.warn('[Learnly] Auth interceptor error, proceeding without header:', error);
  }
  
  return config;
});

// ─────────────────────────────────────
// RESPONSE INTERCEPTOR — global error handler
// ─────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { addToast } = useToastStore.getState();

    // 1. Handle Auth errors (401)
    if (error.response?.status === 401) {
      await useAuthStore.getState().signOut();
      addToast('Session expired. Please log in again.', 'error');
      window.location.href = '/login';
    } 
    // 2. Handle Network errors
    else if (!error.response) {
      addToast('Network error. Check your internet connection.', 'error');
    }
    // 3. Handle Server errors (500)
    else if (error.response.status >= 500) {
      addToast('Server encountered an issue. Retrying...', 'warning');
    }
    // 4. Handle Validation errors (422/400)
    else if (error.response.status === 400 || error.response.status === 422) {
      const msg = error.response.data?.detail || 'Invalid request.';
      addToast(typeof msg === 'string' ? msg : 'Please check your inputs.', 'error');
    }

    return Promise.reject(error);
  }
);

export default api;

