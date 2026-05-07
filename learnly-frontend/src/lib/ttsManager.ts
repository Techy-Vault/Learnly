// ══════════════════════════════════════════════════════════
// TTS / NARRATION MANAGER  (Sprint 3 — Full)
// Primary:  Sarvam TTS API via backend (natural Indian voices)
// Fallback: Web SpeechSynthesis (offline, built-in voices)
//
// Features:
//   • Sentence-chunked narration (bypasses 200-char limit)
//   • Playback speed control (0.5x – 2.0x)
//   • Tier-adaptive tone (sprout → builder)
//   • Multilingual voice selection
//   • Chapter audiobook mode with progress tracking
//   • Accessible controls (ARIA live regions)
// ══════════════════════════════════════════════════════════
import api from '../api/axios';
import { announcer } from '../utils/announcer';

export interface NarrationOptions {
  language?: string;      // BCP-47, e.g. 'hi-IN'
  tier?:     string;      // sprout | scholar | achiever | builder
  rate?:     number;      // 0.5–2.0
  pitch?:    number;      // 0.5–2.0
  volume?:   number;      // 0.0–1.0
  useSarvam?: boolean;    // prefer Sarvam TTS over Web Speech
  speaker?:  string;      // Sarvam speaker name
}

export type NarrationStatus = 'idle' | 'loading' | 'speaking' | 'paused' | 'error';
type NarrationStatusCb = (status: NarrationStatus) => void;
type NarrationProgressCb = (sentenceIndex: number, total: number) => void;

// ── Tier personality mapping ──────────────────────────────
const TIER_RATES: Record<string, number> = {
  sprout:   0.82,  // Slower & clearer
  scholar:  1.0,
  achiever: 1.05,
  builder:  1.1,
};
const TIER_PITCHES: Record<string, number> = {
  sprout:   1.2,   // Higher, animated
  scholar:  1.0,
  achiever: 0.95,
  builder:  0.9,
};

// ── Language → Sarvam speaker map ────────────────────────
const LANG_SPEAKER_MAP: Record<string, string> = {
  'en-IN': 'meera',
  'hi-IN': 'arvind',
  'kn-IN': 'pavithra',
  'ta-IN': 'kalpana',
  'te-IN': 'mimi',
  'ml-IN': 'sobhana',
  'bn-IN': 'arushi',
  'mr-IN': 'isha',
  'gu-IN': 'manisha',
};

// ── Sentence splitter ────────────────────────────────────
function splitIntoSentences(text: string): string[] {
  return text
    .replace(/([.!?।])\s+/g, '$1|')
    .split('|')
    .map(s => s.trim())
    .filter(Boolean);
}

export class TTSManager {
  private static instance: TTSManager;

  // Web Speech API
  private synth: SpeechSynthesis | null = null;
  private utterance: SpeechSynthesisUtterance | null = null;

  // Sarvam / backend TTS
  private sarvamAudio: HTMLAudioElement | null = null;
  private sarvamQueue: string[] = [];
  private sarvamIndex = 0;

  // Status
  private onStatusCb:   NarrationStatusCb   | null = null;
  private onProgressCb: NarrationProgressCb | null = null;
  private currentStatus: NarrationStatus = 'idle';
  private isPausedState = false;

  // Narration session state
  private sentences:       string[] = [];
  private sentenceIndex:   number   = 0;
  private currentOptions:  NarrationOptions = {};

  public static getInstance(): TTSManager {
    if (!TTSManager.instance) {
      TTSManager.instance = new TTSManager();
    }
    return TTSManager.instance;
  }

  private constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
    }
  }

  public isSupported(): boolean { return !!this.synth || typeof HTMLAudioElement !== 'undefined'; }

  public onStatus(cb: NarrationStatusCb): void         { this.onStatusCb   = cb; }
  public onProgress(cb: NarrationProgressCb): void     { this.onProgressCb = cb; }

  private setStatus(status: NarrationStatus): void {
    this.currentStatus = status;
    this.onStatusCb?.(status);

    if (status === 'speaking' && this.sentenceIndex === 0) {
      announcer.announce('Starting narration');
    }
    if (status === 'error') {
      announcer.announce('Speech playback error', 'assertive');
    }
  }


  public getStatus(): NarrationStatus { return this.currentStatus; }

  // ── Get best Web Speech voice for language ──────────────
  private getVoice(lang: string): SpeechSynthesisVoice | null {
    if (!this.synth) return null;
    const voices = this.synth.getVoices();
    return (
      voices.find(v => v.lang === lang) ??
      voices.find(v => v.lang.startsWith(lang.split('-')[0])) ??
      null
    );
  }

  // ═══════════════════════════════════════════════════════
  // PUBLIC API
  // ═══════════════════════════════════════════════════════

  /**
   * Speak a short text (single utterance).
   */
  public speak(text: string, options: NarrationOptions = {}): void {
    this.stop();
    this.currentOptions = options;

    if (options.useSarvam) {
      this._speakViaSarvam([text], options, 0);
    } else {
      this._speakWebSpeech(text, options);
    }
  }

  /**
   * Narrate a long passage, split into sentences.
   * Tracks progress and supports pause/resume.
   */
  public narrate(text: string, options: NarrationOptions = {}): void {
    this.stop();
    this.sentences     = splitIntoSentences(text);
    this.sentenceIndex = 0;
    this.currentOptions = options;
    this.isPausedState  = false;

    if (this.sentences.length === 0) return;

    if (options.useSarvam) {
      this._speakViaSarvam(this.sentences, options, 0);
    } else {
      this._narrateWebSpeech(options);
    }
  }

  public pause(): void {
    if (this.currentStatus !== 'speaking') return;
    this.isPausedState = true;

    if (this.sarvamAudio && !this.sarvamAudio.paused) {
      this.sarvamAudio.pause();
    } else if (this.synth?.speaking) {
      this.synth.pause();
    }
    this.setStatus('paused');
  }

  public resume(): void {
    if (this.currentStatus !== 'paused') return;
    this.isPausedState = false;

    if (this.sarvamAudio?.paused) {
      this.sarvamAudio.play().catch(() => {});
    } else if (this.synth?.paused) {
      this.synth.resume();
    }
    this.setStatus('speaking');
  }

  public stop(): void {
    this.isPausedState   = false;
    this.sentences       = [];
    this.sentenceIndex   = 0;
    this.sarvamQueue     = [];
    this.sarvamIndex     = 0;

    if (this.sarvamAudio) {
      this.sarvamAudio.pause();
      this.sarvamAudio.src = '';
      this.sarvamAudio     = null;
    }

    if (this.synth) {
      this.synth.cancel();
      this.utterance = null;
    }

    this.setStatus('idle');
  }

  /**
   * Change playback speed for current session.
   */
  public setRate(rate: number): void {
    this.currentOptions.rate = rate;
    if (this.sarvamAudio) {
      this.sarvamAudio.playbackRate = rate;
    }
    if (this.utterance) {
      this.utterance.rate = rate;
    }
  }

  public isSpeaking(): boolean { return this.currentStatus === 'speaking'; }
  public isPaused():   boolean { return this.currentStatus === 'paused'; }
  public getProgress(): { current: number; total: number } {
    return { current: this.sentenceIndex, total: this.sentences.length };
  }

  // ═══════════════════════════════════════════════════════
  // WEB SPEECH IMPLEMENTATION
  // ═══════════════════════════════════════════════════════
  private _speakWebSpeech(text: string, options: NarrationOptions): void {
    if (!this.synth) { this.setStatus('error'); return; }

    const {
      language = 'en-IN',
      tier     = 'scholar',
      rate     = TIER_RATES[tier]   ?? 1.0,
      pitch    = TIER_PITCHES[tier] ?? 1.0,
      volume   = 1.0,
    } = options;

    this.utterance      = new SpeechSynthesisUtterance(text);
    this.utterance.lang = language;
    this.utterance.rate = rate;
    this.utterance.pitch = pitch;
    this.utterance.volume = volume;

    const voice = this.getVoice(language);
    if (voice) this.utterance.voice = voice;

    this.utterance.onstart  = () => this.setStatus('speaking');
    this.utterance.onend    = () => this.setStatus('idle');
    this.utterance.onerror  = (e) => {
      console.error('[TTS] Web Speech error:', e.error);
      this.setStatus('error');
    };
    this.utterance.onpause  = () => this.setStatus('paused');
    this.utterance.onresume = () => this.setStatus('speaking');

    this._waitForVoices().then(() => this.synth!.speak(this.utterance!));
    this.setStatus('speaking');
  }

  private _narrateWebSpeech(options: NarrationOptions): void {
    if (!this.synth || this.sentences.length === 0) return;

    const speakNext = () => {
      if (this.isPausedState) return;
      if (this.sentenceIndex >= this.sentences.length) {
        this.setStatus('idle');
        return;
      }

      const sentence = this.sentences[this.sentenceIndex];
      const {
        language = 'en-IN',
        tier     = 'scholar',
        rate     = TIER_RATES[tier]   ?? 1.0,
        pitch    = TIER_PITCHES[tier] ?? 1.0,
        volume   = 1.0,
      } = options;

      const utt      = new SpeechSynthesisUtterance(sentence);
      utt.lang       = language;
      utt.rate       = rate;
      utt.pitch      = pitch;
      utt.volume     = volume;
      const voice    = this.getVoice(language);
      if (voice) utt.voice = voice;

      utt.onend = () => {
        this.sentenceIndex++;
        this.onProgressCb?.(this.sentenceIndex, this.sentences.length);
        speakNext();
      };
      utt.onerror = () => {
        // Skip broken sentences
        this.sentenceIndex++;
        speakNext();
      };

      this.synth!.speak(utt);
      if (this.sentenceIndex === 0) this.setStatus('speaking');
    };

    this._waitForVoices().then(() => speakNext());
  }

  private _waitForVoices(): Promise<void> {
    return new Promise(resolve => {
      if (!this.synth) { resolve(); return; }
      if (this.synth.getVoices().length > 0) { resolve(); return; }
      window.speechSynthesis.onvoiceschanged = () => resolve();
      setTimeout(resolve, 1000); // max wait
    });
  }

  // ═══════════════════════════════════════════════════════
  // SARVAM TTS IMPLEMENTATION (via backend proxy)
  // ═══════════════════════════════════════════════════════
  private async _speakViaSarvam(
    sentences: string[],
    options: NarrationOptions,
    startIndex: number,
  ): Promise<void> {
    this.sarvamQueue = sentences;
    this.sarvamIndex = startIndex;

    await this._sarvamPlayNext(options);
  }

  private async _sarvamPlayNext(options: NarrationOptions): Promise<void> {
    if (this.isPausedState) return;
    if (this.sarvamIndex >= this.sarvamQueue.length) {
      this.setStatus('idle');
      return;
    }

    const text         = this.sarvamQueue[this.sarvamIndex];
    const language     = options.language ?? 'en-IN';
    const speaker      = options.speaker ?? LANG_SPEAKER_MAP[language] ?? 'meera';
    const languageCode = language.split('-')[0];

    this.setStatus('loading');

    try {
      const response = await api.post('/voice/tts/', {
        text,
        language: languageCode,
        speaker: speaker,
        pace: options.rate ?? TIER_RATES[options.tier ?? 'scholar'] ?? 1.0,
      }, { responseType: 'blob' });

      const blob = response.data;
      const url  = URL.createObjectURL(blob);

      this.sarvamAudio     = new Audio(url);
      this.sarvamAudio.playbackRate = options.rate ?? 1.0;
      this.sarvamAudio.volume       = options.volume ?? 1.0;

      this.sarvamAudio.onplay  = () => this.setStatus('speaking');
      this.sarvamAudio.onpause = () => {
        if (!this.isPausedState) return;
        this.setStatus('paused');
      };
      this.sarvamAudio.onended = () => {
        URL.revokeObjectURL(url);
        this.sarvamIndex++;
        this.sentenceIndex = this.sarvamIndex;
        this.onProgressCb?.(this.sarvamIndex, this.sarvamQueue.length);
        this._sarvamPlayNext(options);
      };
      this.sarvamAudio.onerror = () => {
        // Fall back to Web Speech for this sentence
        console.warn('[TTS] Sarvam audio error, falling back to Web Speech');
        this._speakWebSpeech(text, options);
      };

      await this.sarvamAudio.play();
    } catch (err) {
      console.warn('[TTS] Sarvam TTS failed, falling back to Web Speech:', err);
      // Fallback to Web Speech for the full remaining queue
      this.sentences     = this.sarvamQueue.slice(this.sarvamIndex);
      this.sentenceIndex = 0;
      this._narrateWebSpeech(options);
    }
  }
}
