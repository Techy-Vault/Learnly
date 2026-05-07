// ══════════════════════════════════════════════════════════
// WHISPER SERVICE  —  Sprint 3
// Wraps Whisper.cpp WebAssembly worker for offline STT.
// ══════════════════════════════════════════════════════════

export interface WhisperSTTResult {
  text: string;
  is_final: boolean;
  confidence?: number;
}

export class WhisperService {
  private static instance: WhisperService;
  private worker: Worker | null = null;
  private isLoaded = false;
  private onResultCb: ((res: WhisperSTTResult) => void) | null = null;

  public static getInstance(): WhisperService {
    if (!WhisperService.instance) {
      WhisperService.instance = new WhisperService();
    }
    return WhisperService.instance;
  }

  private constructor() {
    // Lazy init via start()
  }

  public async init(): Promise<void> {
    if (this.worker) return;

    return new Promise((resolve, reject) => {
      try {
        // In a real build, this would be a reference to a worker script
        // that loads whisper.wasm and the model.bin.
        this.worker = new Worker(new URL('./whisperWorker.ts', import.meta.url), {
          type: 'module'
        });

        this.worker.onmessage = (e) => {
          const { type, data } = e.data;
          if (type === 'LOADED') {
            this.isLoaded = true;
            resolve();
          } else if (type === 'RESULT') {
            this.onResultCb?.(data);
          } else if (type === 'ERROR') {
            reject(new Error(data));
          }
        };

        this.worker.postMessage({ type: 'INIT' });
      } catch (err) {
        reject(err);
      }
    });
  }

  public onResult(cb: (res: WhisperSTTResult) => void) {
    this.onResultCb = cb;
  }

  public async transcribe(audioBlob: Blob): Promise<void> {
    if (!this.worker || !this.isLoaded) {
      await this.init();
    }

    const arrayBuffer = await audioBlob.arrayBuffer();
    this.worker?.postMessage({
      type: 'TRANSCRIBE',
      audio: arrayBuffer
    }, [arrayBuffer]);
  }

  public isSupported(): boolean {
    return typeof Worker !== 'undefined' && typeof WebAssembly !== 'undefined';
  }

  public isReady(): boolean {
    return this.isLoaded;
  }
}
