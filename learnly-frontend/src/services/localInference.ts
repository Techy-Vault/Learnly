import { openDB, type IDBPDatabase } from 'idb';

import type { ModelStatus, LocalInferenceState } from '../types';

const DB_NAME = 'learnly-offline-ai';
const STORE_NAME = 'models';
const MODEL_URL = 'https://huggingface.co/google/gemma-2b-it-GGUF/resolve/main/gemma-2b-it-q4_k_m.gguf';
const WASM_URL = '/assets/wasm/llama.cpp.wasm';

export class LocalInferenceService {
  private static instance: LocalInferenceService;
  private db: IDBPDatabase | null = null;
  private state: LocalInferenceState = {
    status: 'idle',
    progress: 0,
    error: null,
  };
  private onStateChange: ((state: LocalInferenceState) => void) | null = null;
  private worker: Worker | null = null;

  private constructor() {}

  public static getInstance(): LocalInferenceService {
    if (!LocalInferenceService.instance) {
      LocalInferenceService.instance = new LocalInferenceService();
    }
    return LocalInferenceService.instance;
  }

  public setStateListener(listener: (state: LocalInferenceState) => void) {
    this.onStateChange = listener;
  }

  private updateState(patch: Partial<LocalInferenceState>) {
    this.state = { ...this.state, ...patch };
    this.onStateChange?.(this.state);
  }

  private async initDB() {
    if (this.db) return this.db;
    this.db = await openDB(DB_NAME, 1, {
      upgrade(db) {
        db.createObjectStore(STORE_NAME);
      },
    });
    return this.db;
  }

  public async checkModelExists(): Promise<boolean> {
    const db = await this.initDB();
    const model = await db.get(STORE_NAME, 'gemma-2b');
    return !!model;
  }

  public async downloadModel() {
    if (this.state.status === 'downloading') return;

    this.updateState({ status: 'downloading', progress: 0, error: null });

    try {
      const response = await fetch(MODEL_URL);
      if (!response.ok) throw new Error(`Failed to download model: ${response.statusText}`);

      const contentLength = response.headers.get('content-length');
      const total = contentLength ? parseInt(contentLength, 10) : 0;
      let loaded = 0;

      const reader = response.body?.getReader();
      if (!reader) throw new Error('ReadableStream not supported');

      const chunks: Uint8Array[] = [];
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        loaded += value.length;
        if (total > 0) {
          this.updateState({ progress: Math.round((loaded / total) * 100) });
        }
      }

      const allChunks = new Uint8Array(loaded);
      let position = 0;
      for (const chunk of chunks) {
        allChunks.set(chunk, position);
        position += chunk.length;
      }

      const db = await this.initDB();
      await db.put(STORE_NAME, allChunks, 'gemma-2b');

      this.updateState({ status: 'ready', progress: 100 });
    } catch (error) {
      console.error('Model Download Error:', error);
      this.updateState({ status: 'error', error: (error as Error).message });
    }
  }

  public async initializeEngine() {
    if (this.state.status === 'ready' && this.worker) return;

    this.updateState({ status: 'loading', error: null });

    try {
      const exists = await this.checkModelExists();
      if (!exists) {
        this.updateState({ status: 'idle', error: 'Model not found. Please download first.' });
        return;
      }

      // Initialize Worker for llama.cpp
      // In a real scenario, we'd have a worker script that loads the WASM
      // and communicates with this service.
      this.worker = new Worker(new URL('./llamaWorker.ts', import.meta.url), { type: 'module' });
      
      const db = await this.initDB();
      const modelData = await db.get(STORE_NAME, 'gemma-2b');

      this.worker.postMessage({ type: 'init', modelData });

      return new Promise<void>((resolve, reject) => {
        if (!this.worker) return reject('Worker failed to init');
        this.worker.onmessage = (e) => {
          if (e.data.type === 'ready') {
            this.updateState({ status: 'ready' });
            resolve();
          } else if (e.data.type === 'error') {
            this.updateState({ status: 'error', error: e.data.error });
            reject(e.data.error);
          }
        };
      });
    } catch (error) {
      this.updateState({ status: 'error', error: (error as Error).message });
    }
  }

  public async generateResponse(prompt: string, onChunk?: (chunk: string) => void): Promise<string> {
    if (this.state.status !== 'ready' || !this.worker) {
      throw new Error('Inference engine not ready');
    }

    return new Promise((resolve, reject) => {
      if (!this.worker) return reject('Worker not found');
      
      let fullText = '';
      const handleMessage = (e: MessageEvent) => {
        if (e.data.type === 'chunk') {
          fullText += e.data.text;
          onChunk?.(e.data.text);
        } else if (e.data.type === 'response') {
          this.worker?.removeEventListener('message', handleMessage);
          resolve(e.data.text);
        } else if (e.data.type === 'error') {
          this.worker?.removeEventListener('message', handleMessage);
          reject(e.data.error);
        }
      };

      this.worker.addEventListener('message', handleMessage);
      this.worker.postMessage({ type: 'generate', prompt });
    });
  }
}
