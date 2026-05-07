import { useVoiceStore } from '../store/voiceStore';

const LOG_PREFIX       = '[WakeWordDetector]';
const CONFIDENCE_MIN   = 0.55; // Lower = easier to trigger, Higher = fewer false positives
const CYCLE_SLEEP_MS  = 2500;  // Sleep between cycles (battery saving)
const MAX_ALTERNATIVES = 5;    // More alternatives = better detection

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

type SpeechRecognition = any;
type SpeechRecognitionEvent = any;
type SpeechRecognitionErrorEvent = any;

export class WakeWordDetector {
  private static instance: WakeWordDetector;
  
  private recognition: SpeechRecognition | null = null;
  private isActive: boolean = false;
  private isListening: boolean = false;
  private language: string = 'en-US';
  private wakeWords: string[] = ['hey lumi', 'lumi', 'hello lumi', 'hi lumi', 'hey loomi'];
  
  // To avoid interfering with active voice interaction
  private externalListening: boolean = false;
  private pausedForVisibility: boolean = false;

  private isExternalListening = false;
  private onWakeWordCb: (() => void) | null = null;
  private onStatusCb: ((active: boolean) => void) | null = null;
  
  private constructor() {
    this._setupVisibilityListener();
  }

  public static getInstance(): WakeWordDetector {
    if (!WakeWordDetector.instance) {
      WakeWordDetector.instance = new WakeWordDetector();
    }
    return WakeWordDetector.instance;
  }

  public onWakeWord(cb: () => void): void {
    this.onWakeWordCb = cb;
  }

  public onStatus(cb: (active: boolean) => void): void {
    this.onStatusCb = cb;
    if (this.isActive) cb(true);
  }

  // ── PUBLIC API ─────────────────────────────────────────────────────────────

  public async start(lang: string = 'en-US'): Promise<void> {
    this.language = lang;
    this.isActive = true;
    if (this.onStatusCb) this.onStatusCb(true);
    console.log(`${LOG_PREFIX} Service active (Wake words: ${this.wakeWords.join(', ')})`);
    
    this._startCycle();
  }

  public stop(): void {
    this.isActive = false;
    if (this.onStatusCb) this.onStatusCb(false);
    this._cleanup();
    console.log(`${LOG_PREFIX} Service stopped`);
  }


  public setExternalListening(listening: boolean): void {
    this.externalListening = listening;
    if (listening) {
      this._cleanup();
    } else {
      if (this.isActive) this._startCycle();
    }
  }

  // ── PRIVATE HELPERS ────────────────────────────────────────────────────────

  private _startCycle(): void {
    if (!this.isActive || this.pausedForVisibility || this.externalListening) return;

    if (this.isListening || this.recognition) {
      console.debug(`${LOG_PREFIX} Already listening, skipping cycle start.`);
      return;
    }

    const SpeechRecognitionValue = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionValue) {
      console.warn('WakeWordDetector: Speech recognition not supported in this browser.');
      return;
    }

    try {
      this.recognition = new SpeechRecognitionValue();
      this.recognition.lang             = this.language;
      this.recognition.interimResults   = false;
      this.recognition.maxAlternatives  = MAX_ALTERNATIVES;
      this.recognition.continuous       = false; // We use cycles to save battery/resources

      this.recognition.onstart = () => {
        this.isListening = true;
      };

      this.recognition.onresult = (event: SpeechRecognitionEvent) => {
        const results = event.results[event.results.length - 1];
        let foundMatch = false;

        for (let i = 0; i < results.length; i++) {
          const alt = results[i];
          const text = alt.transcript.toLowerCase().trim();
          const confidence = alt.confidence;

          console.debug(`${LOG_PREFIX} Heard: "${text}" (Conf: ${confidence.toFixed(2)})`);

          if (this.wakeWords.some(word => text.includes(word)) && confidence > CONFIDENCE_MIN) {
            foundMatch = true;
            this._handleTrigger();
            break;
          }
        }
      };

      this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        if (event.error === 'network') {
          console.warn(`${LOG_PREFIX} Network error detected. Throttling reconnect...`);
          // Stop current cycle and let it restart with a longer delay
          this._cleanup();
          setTimeout(() => { if (this.isActive) this._startCycle(); }, 10000); // 10s cooldown for network
        } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
          console.warn(`${LOG_PREFIX} Error:`, event.error);
        }
      };

      this.recognition.onend = () => {
        this.isListening = false;
        this.recognition = null;
        
        // Cycle with a small delay
        if (this.isActive && !this.externalListening && !this.pausedForVisibility) {
          setTimeout(() => this._startCycle(), CYCLE_SLEEP_MS);
        }
      };

      this.recognition.start();
    } catch (e) {
      console.error(`${LOG_PREFIX} Failed to start recognition`, e);
      this.isListening = false;
      this.recognition = null;
    }
  }

  private _handleTrigger(): void {
    console.log(`${LOG_PREFIX} Wake word detected!`);
    
    // Stop current cycle to let the main STT take over
    this._cleanup();

    // Notify voice store
    const { startListening } = useVoiceStore.getState();
    startListening();

    // Call external callback
    if (this.onWakeWordCb) this.onWakeWordCb();
  }


  private _cleanup(): void {
    if (this.recognition) {
      try {
        this.recognition.abort();
      } catch (e) {}
      this.recognition = null;
    }
    this.isListening = false;
  }

  private _setupVisibilityListener(): void {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pausedForVisibility = true;
        this._cleanup();
      } else {
        this.pausedForVisibility = false;
        if (this.isActive) this._startCycle();
      }
    });
  }
}
