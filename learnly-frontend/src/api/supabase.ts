import { createClient } from '@supabase/supabase-js';

// ── Graceful fallback so app renders even without env vars configured yet ──
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '[Learnly] VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing. ' +
    'Create a .env.local file with your Supabase project credentials. ' +
    'Auth will not work until these are set.'
  );
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key'
);
