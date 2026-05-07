// ══════════════════════════════════════════════════════════
// SPEECH-TO-TEXT MANAGER  (Sprint 3 — Full)
// Tier 1: Web Speech API (online, 70+ languages, live interim)
// Tier 2: Sarvam STT API (online, superior Indian lang accuracy)
// Tier 3: Offline fallback — guides user to type or retry
//
// Architecture:
//   • Web Speech API runs live for interim transcripts
//   • On session end, optionally sends audio blob to Sarvam
//     for a refined final transcript
//   • If Web Speech unsupported → MediaRecorder → Sarvam only
// ══════════════════════════════════════════════════════════

import { WhisperService } from '../services/whisperService';
import { useVoiceStore } from '../store/voiceStore';
import api from '../api/axios';
import { announcer } from '../utils/announcer';

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

type SpeechRecognition = any;
type SpeechRecognitionEvent = any;
type SpeechRecognitionErrorEvent = any;

export type STTStatus = 'idle' | 'listening' | 'processing' | 'error' | 'unsupported';

export interface STTResult {
  transcript: string;
  isFinal: boolean;
  language?: string;
  confidence?: number;
  source?: 'web-speech' | 'sarvam' | 'whisper-offline' | 'offline';
}

export interface STTConfig {
  /** Use Sarvam for refined final transcript (requires API + microphone access) */
  enhanceWithSarvam?: boolean;
  /** BCP-47 language code override */
  language?: string;
  /** Continuous listening mode */
  continuous?: boolean;
}

type STTCallback   = (result: STTResult) => void;
type StatusCallback = (status: STTStatus, error?: string) => void;

// All Sarvam-compatible language codes (BCP-47)
export const SARVAM_LANGUAGES: Record<string, string> = {
  'en':  'en-IN',
  'hi':  'hi-IN',
  'bn':  'bn-IN',
  'te':  'te-IN',
  'mr':  'mr-IN',
  'ta':  'ta-IN',
  'gu':  'gu-IN',
  'kn':  'kn-IN',
  'ml':  'ml-IN',
  'pa':  'pa-IN',
  'od':  'or-IN',
  'or':  'or-IN',
  'as':  'as-IN',
  'English':   'en-IN',
  'Hindi':     'hi-IN',
  'Kannada':   'kn-IN',
  'Tamil':     'ta-IN',
  'Telugu':    'te-IN',
  'Malayalam': 'ml-IN',
  'Bengali':   'bn-IN',
  'Marathi':   'mr-IN',
  'Gujarati':  'gu-IN',
};

// ── Singleton STT Manager ─────────────────────────────────
export class STTManager {
  private static instance: STTManager;

  // Web Speech API
  private recognition: SpeechRecognition | null = null;
  private isListening = false;
  private currentLanguage = 'en-IN';

  // MediaRecorder for Sarvam enhancement
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private mediaStream: MediaStream | null = null;

  // Callbacks
  private onResultCb:  STTCallback    | null = null;
  private onStatusCb:  StatusCallback | null = null;

  // Config
  private config: STTConfig = {};

  public static getInstance(): STTManager {
    if (!STTManager.instance) {
      STTManager.instance = new STTManager();
    }
    return STTManager.instance;
  }

  // ── Browser support ──────────────────────────────────────
  private getWebSpeechAPI(): any {
    return (
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition ||
      null
    );
  }


  public isWebSpeechSupported(): boolean {
    return !!this.getWebSpeechAPI();
  }

  public isMediaRecorderSupported(): boolean {
    return typeof MediaRecorder !== 'undefined';
  }

  public isSupported(): boolean {
    return this.isWebSpeechSupported() || this.isMediaRecorderSupported();
  }

  // ── Language ─────────────────────────────────────────────
  public setLanguage(language: string): void {
    this.currentLanguage = SARVAM_LANGUAGES[language] ?? language ?? 'en-IN';
    if (this.recognition) {
      this.recognition.lang = this.currentLanguage;
    }
  }

  // ── Callbacks ────────────────────────────────────────────
  public onResult(cb: STTCallback): void   { this.onResultCb  = cb; }
  public onStatus(cb: StatusCallback): void { this.onStatusCb = cb; }

  private notify(status: STTStatus, error?: string): void {
    this.onStatusCb?.(status, error);
    
    // Announce for screen readers
    if (status === 'listening') announcer.announce('Listening for voice input');
    if (status === 'processing') announcer.announce('Processing your voice');
    if (status === 'error') announcer.announce(`Voice error: ${error}`, 'assertive');
  }

  private emitResult(result: STTResult): void {
    this.onResultCb?.(result);
  }

  // ── Start ────────────────────────────────────────────────
  public async start(language?: string, config: STTConfig = {}): Promise<void> {
    if (this.isListening) return;

    this.config = config;
    if (language) this.setLanguage(language);

    // ── PATH 1: Web Speech API (preferred) ─────────────────
    if (this.isWebSpeechSupported()) {
      await this._startWebSpeech(config);
    }
    // ── PATH 2: MediaRecorder → Sarvam (online preferred) ──
    else if (this.isMediaRecorderSupported()) {
      await this._startMediaRecorder();
    }
    // ── PATH 3: Whisper.cpp (Offline fallback) ─────────────
    else if (WhisperService.getInstance().isSupported()) {
      await this._startWhisperOffline();
    } else {
      this.notify('unsupported', 'Voice input is not supported in this browser. Please use Chrome or Edge.');
    }
  }

  // ── Web Speech API implementation ─────────────────────────
  private async _startWebSpeech(config: STTConfig): Promise<void> {
    const SR = this.getWebSpeechAPI()!;
    this.recognition = new SR();
    this.recognition.lang              = this.currentLanguage;
    this.recognition.interimResults    = true;
    this.recognition.maxAlternatives   = 1;
    this.recognition.continuous        = config.continuous ?? false;

    // Optionally record audio in parallel for Sarvam enhancement
    if (config.enhanceWithSarvam) {
      await this._initMediaRecorder().catch(() => {
        /* non-fatal: Web Speech still works */
      });
    }

    this.recognition.onstart = () => {
      this.isListening = true;
      this.notify('listening');
    };

    this.recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interimTranscript = '';
      let finalTranscript   = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript;
        } else {
          interimTranscript += result[0].transcript;
        }
      }

      if (finalTranscript) {
        this.emitResult({
          transcript: finalTranscript.trim(),
          isFinal:    true,
          language:   this.currentLanguage,
          confidence: event.results[event.results.length - 1]?.[0]?.confidence,
          source:     'web-speech',
        });
        // If Sarvam enhancement requested, also get Sarvam transcript
        if (config.enhanceWithSarvam && this.audioChunks.length > 0) {
          this._sendToSarvam();
        }
      } else if (interimTranscript) {
        this.emitResult({
          transcript: interimTranscript.trim(),
          isFinal:    false,
          language:   this.currentLanguage,
          source:     'web-speech',
        });
      }
    };

    this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      this.isListening = false;
      this._stopMediaRecorder();
      const msg =
        event.error === 'no-speech'    ? 'No speech detected. Please try again.' :
        event.error === 'not-allowed'  ? 'Microphone permission denied. Please allow access.' :
        event.error === 'audio-capture'? 'No microphone found.' :
        event.error === 'network'      ? 'Network error. Voice recognition needs internet.' :
                                         `Voice error: ${event.error}`;
      this.notify('error', msg);
    };

    this.recognition.onend = () => {
      this.isListening = false;
      this._stopMediaRecorder();
      this.notify('idle');
    };

    try {
      this.recognition.start();
    } catch {
      this.notify('error', 'Could not start voice recognition. Please try again.');
    }
  }

  // ── MediaRecorder-only path (no Web Speech API) ────────────
  private async _startMediaRecorder(): Promise<void> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaStream = stream;
      this.audioChunks  = [];

      this.mediaRecorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : 'audio/ogg;codecs=opus',
      });

      this.mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) this.audioChunks.push(e.data);
      };

      this.mediaRecorder.onstop = async () => {
        this.notify('processing');
        await this._sendToSarvam();
        this.notify('idle');
        this.isListening = false;
        this._releaseStream();
      };

      this.mediaRecorder.start(250); // 250ms timeslices for low-latency chunks
      this.isListening = true;
      this.notify('listening');
    } catch (err: any) {
      const msg = err?.name === 'NotAllowedError'
        ? 'Microphone permission denied.'
        : 'Could not access microphone.';
      this.notify('error', msg);
    }
  }

  // ── Init MediaRecorder in parallel with Web Speech ─────────
  private async _initMediaRecorder(): Promise<void> {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.mediaStream  = stream;
    this.audioChunks  = [];

    this.mediaRecorder = new MediaRecorder(stream, {
      mimeType: MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/ogg',
    });

    this.mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) this.audioChunks.push(e.data);
    };

    this.mediaRecorder.start(500);
  }

  private _stopMediaRecorder(): void {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      try { this.mediaRecorder.stop(); } catch { /* ignore */ }
    }
    this._releaseStream();
  }

  private _releaseStream(): void {
    this.mediaStream?.getTracks().forEach(t => t.stop());
    this.mediaStream   = null;
    this.mediaRecorder = null;
  }

  // ── Send audio blob to Sarvam STT API ──────────────────────
  private async _sendToSarvam(): Promise<void> {
    if (this.audioChunks.length === 0) return;

    try {
      const blob     = new Blob(this.audioChunks, { type: 'audio/webm' });
      // Keep chunks until we are sure we don't need them for fallback

      const formData = new FormData();
      formData.append('audio', blob, 'recording.webm');
      formData.append('language', this.currentLanguage);

      const response = await api.post('/voice/stt/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      const data = response.data;
      if (data.transcript) {
        this.audioChunks = []; // Success, clear now
        this.emitResult({
          transcript: data.transcript,
          isFinal:    true,
          language:   data.language ?? this.currentLanguage,
          source:     'sarvam',
        });
      }
    } catch (err) {
      console.warn('[STT] Sarvam enhancement failed, checking for offline Whisper:', err);
      
      // Tier 3: Attempt Offline Whisper if online failed
      const whisper = WhisperService.getInstance();
      if (whisper.isSupported()) {
        try {
          const blob = new Blob(this.audioChunks, { type: 'audio/webm' });
          this.notify('processing');
          await whisper.transcribe(blob);
          whisper.onResult((res) => {
            if (res.is_final) {
              this.emitResult({
                transcript: res.text,
                isFinal:    true,
                source:     'whisper-offline'
              });
              this.notify('idle');
            }
          });
        } catch (whisperErr) {
          console.error('[STT] Whisper offline also failed:', whisperErr);
        }
      }
    }
  }

  // ── Whisper.cpp Offline Path ──────────────────────────────
  private async _startWhisperOffline(): Promise<void> {
    const whisper = WhisperService.getInstance();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaStream = stream;
      this.audioChunks  = [];

      this.mediaRecorder = new MediaRecorder(stream);
      this.mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) this.audioChunks.push(e.data);
      };

      this.mediaRecorder.onstop = async () => {
        const blob = new Blob(this.audioChunks, { type: 'audio/webm' });
        await whisper.transcribe(blob);
        whisper.onResult((res) => {
          if (res.is_final) {
            this.emitResult({
              transcript: res.text,
              isFinal:    true,
              source:     'whisper-offline'
            });
            this.notify('idle');
            this.isListening = false;
            this._releaseStream();
          }
        });
      };

      this.mediaRecorder.start();
      this.isListening = true;
      this.notify('listening');
    } catch (err) {
      this.notify('error', 'Offline voice recognition failed.');
    }
  }


  // ── Stop ────────────────────────────────────────────────────
  public stop(): void {
    if (this.recognition && this.isListening) {
      try { this.recognition.stop(); } catch { /* ignore */ }
    }
    this._stopMediaRecorder();
    this.isListening = false;
  }

  public toggle(language?: string, config?: STTConfig): void {
    if (this.isListening) {
      this.stop();
    } else {
      this.start(language, config);
    }
  }

  public getIsListening(): boolean { return this.isListening; }
  public getCurrentLanguage(): string { return this.currentLanguage; }
}
