// ══════════════════════════════════════
// VOICE STORE  (Sprint 3 — Full)
// Manages global STT + TTS state
// ══════════════════════════════════════

import { create } from 'zustand';
import type { STTStatus, STTResult } from '../lib/sttManager';
import type { NarrationStatus, NarrationOptions } from '../lib/ttsManager';

interface VoiceState {
  // ── STT ──────────────────────────────────────────────────
  sttStatus:        STTStatus;
  sttError:         string | null;
  interimTranscript: string;
  finalTranscript:  string;
  isListening:      boolean;
  detectedLanguage: string | null;

  // ── TTS / Narration ───────────────────────────────────────
  narrationStatus:  NarrationStatus;
  narrationText:    string | null;
  narrationTitle:   string | null;
  narrationProgress: { current: number; total: number };
  playbackRate:     number;

  // ── Wake Word ─────────────────────────────────────────────
  wakeWordTriggered: boolean;
  wakeWordActive:    boolean;

  // ── Actions: STT ──────────────────────────────────────────
  startListening:  (language?: string) => void;
  stopListening:   () => void;
  toggleListening: (language?: string) => void;
  clearTranscript: () => void;

  // ── Actions: TTS ──────────────────────────────────────────
  speakText:       (text: string, options?: NarrationOptions) => void;
  narrateContent:  (title: string, text: string, options?: NarrationOptions) => void;
  pauseNarration:  () => void;
  resumeNarration: () => void;
  stopNarration:   () => void;
  setPlaybackRate: (rate: number) => void;

  // ── Actions: Wake Word ────────────────────────────────────
  setWakeWordTriggered: (val: boolean) => void;
  setWakeWordActive:    (val: boolean) => void;

  // ── Internal setters (used by manager callbacks) ─────────
  _setSttResult:       (result: STTResult) => void;
  _setSttStatus:       (status: STTStatus, error?: string) => void;
  _setNarrationStatus: (status: NarrationStatus) => void;
  _setNarrationProgress: (current: number, total: number) => void;
}

export const useVoiceStore = create<VoiceState>((set, get) => ({
  // ── STT defaults ─────────────────────────────────────────
  sttStatus:         'idle',
  sttError:          null,
  interimTranscript: '',
  finalTranscript:   '',
  isListening:       false,
  detectedLanguage:  null,

  // ── TTS defaults ─────────────────────────────────────────
  narrationStatus:   'idle',
  narrationText:     null,
  narrationTitle:    null,
  narrationProgress: { current: 0, total: 0 },
  playbackRate:      1.0,

  // ── Wake Word defaults ───────────────────────────────────
  wakeWordTriggered: false,
  wakeWordActive:    false,

  // ═══════════════════════════════════════════════════════
  // STT ACTIONS
  // ═══════════════════════════════════════════════════════
  startListening: async (language) => {
    const { STTManager } = await import('../lib/sttManager');
    const mgr = STTManager.getInstance();

    mgr.onResult((result: STTResult) => get()._setSttResult(result));
    mgr.onStatus((status, error)     => get()._setSttStatus(status, error));

    await mgr.start(language, { enhanceWithSarvam: true });
    set({ isListening: true, sttError: null, interimTranscript: '', finalTranscript: '' });
  },

  stopListening: async () => {
    const { STTManager } = await import('../lib/sttManager');
    STTManager.getInstance().stop();
    set({ isListening: false });
  },

  toggleListening: async (language) => {
    const { isListening } = get();
    if (isListening) {
      get().stopListening();
    } else {
      get().startListening(language);
    }
  },

  clearTranscript: () => set({ interimTranscript: '', finalTranscript: '' }),

  // ═══════════════════════════════════════════════════════
  // TTS ACTIONS
  // ═══════════════════════════════════════════════════════
  speakText: async (text, options) => {
    const { TTSManager } = await import('../lib/ttsManager');
    const mgr = TTSManager.getInstance();
    mgr.onStatus(status   => get()._setNarrationStatus(status));
    mgr.onProgress((c, t) => get()._setNarrationProgress(c, t));
    mgr.speak(text, { ...options, rate: get().playbackRate });
    set({ narrationText: text, narrationTitle: null });
  },

  narrateContent: async (title, text, options) => {
    const { TTSManager } = await import('../lib/ttsManager');
    const mgr = TTSManager.getInstance();
    mgr.onStatus(status   => get()._setNarrationStatus(status));
    mgr.onProgress((c, t) => get()._setNarrationProgress(c, t));
    mgr.narrate(text, { ...options, rate: get().playbackRate });
    set({ narrationText: text, narrationTitle: title });
  },

  pauseNarration: async () => {
    const { TTSManager } = await import('../lib/ttsManager');
    TTSManager.getInstance().pause();
  },

  resumeNarration: async () => {
    const { TTSManager } = await import('../lib/ttsManager');
    TTSManager.getInstance().resume();
  },

  stopNarration: async () => {
    const { TTSManager } = await import('../lib/ttsManager');
    TTSManager.getInstance().stop();
    set({ narrationText: null, narrationTitle: null, narrationProgress: { current: 0, total: 0 } });
  },

  setPlaybackRate: async (rate) => {
    set({ playbackRate: rate });
    const { TTSManager } = await import('../lib/ttsManager');
    TTSManager.getInstance().setRate(rate);
  },

  // ═══════════════════════════════════════════════════════
  // WAKE WORD ACTIONS
  // ═══════════════════════════════════════════════════════
  setWakeWordTriggered: (val) => set({ wakeWordTriggered: val }),
  setWakeWordActive:    (val) => set({ wakeWordActive: val }),

  // ═══════════════════════════════════════════════════════
  // INTERNAL SETTERS
  // ═══════════════════════════════════════════════════════
  _setSttResult: (result) => {
    if (result.isFinal) {
      set({
        finalTranscript:   result.transcript,
        interimTranscript: '',
        detectedLanguage:  result.language ?? null,
      });
    } else {
      set({ interimTranscript: result.transcript });
    }
  },

  _setSttStatus: (status, error) => {
    set({
      sttStatus:  status,
      sttError:   error ?? null,
      isListening: status === 'listening',
    });
  },

  _setNarrationStatus: (status) => {
    set({ narrationStatus: status });
    if (status === 'idle') {
      setTimeout(
        () => set({ narrationText: null, narrationTitle: null, narrationProgress: { current: 0, total: 0 } }),
        1500
      );
    }
  },

  _setNarrationProgress: (current, total) => {
    set({ narrationProgress: { current, total } });
  },
}));
