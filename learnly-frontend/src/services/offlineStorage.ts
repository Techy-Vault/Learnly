import { openDB, type IDBPDatabase } from 'idb';

import type { Chapter } from '../types';

const DB_NAME = 'learnly-offline-storage';
const CHAPTERS_STORE = 'chapters';
const AUDIO_STORE = 'audio-blobs';

export class OfflineStorageService {
  private static instance: OfflineStorageService;
  private db: IDBPDatabase | null = null;

  private constructor() {}

  public static getInstance(): OfflineStorageService {
    if (!OfflineStorageService.instance) {
      OfflineStorageService.instance = new OfflineStorageService();
    }
    return OfflineStorageService.instance;
  }

  private async initDB() {
    if (this.db) return this.db;
    this.db = await openDB(DB_NAME, 2, {
      upgrade(db, oldVersion, newVersion, transaction) {
        if (!db.objectStoreNames.contains(CHAPTERS_STORE)) {
          db.createObjectStore(CHAPTERS_STORE, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(AUDIO_STORE)) {
          db.createObjectStore(AUDIO_STORE);
        }
        if (!db.objectStoreNames.contains('models')) {
          db.createObjectStore('models');
        }
      },
    });
    return this.db;
  }

  // Model Storage (for local LLMs)
  public async saveModel(modelName: string, buffer: ArrayBuffer) {
    const db = await this.initDB();
    await db.put('models', buffer, modelName);
  }

  public async getModel(modelName: string): Promise<ArrayBuffer | undefined> {
    const db = await this.initDB();
    return db.get('models', modelName);
  }

  // Chapter Storage
  public async saveChapter(chapter: Chapter) {
    const db = await this.initDB();
    await db.put(CHAPTERS_STORE, chapter);
  }

  public async getChapter(id: string): Promise<Chapter | undefined> {
    const db = await this.initDB();
    return db.get(CHAPTERS_STORE, id);
  }

  public async getAllChapters(): Promise<Chapter[]> {
    const db = await this.initDB();
    return db.getAll(CHAPTERS_STORE);
  }

  public async deleteChapter(id: string) {
    const db = await this.initDB();
    await db.delete(CHAPTERS_STORE, id);
    await db.delete(AUDIO_STORE, id);
  }

  // Audio Blob Storage
  public async saveAudioBlob(chapterId: string, blob: Blob) {
    const db = await this.initDB();
    await db.put(AUDIO_STORE, blob, chapterId);
  }

  public async getAudioBlob(chapterId: string): Promise<Blob | undefined> {
    const db = await this.initDB();
    return db.get(AUDIO_STORE, chapterId);
  }

  public async getAudioUrl(chapterId: string): Promise<string | null> {
    const blob = await this.getAudioBlob(chapterId);
    if (!blob) return null;
    return URL.createObjectURL(blob);
  }

  // Utility to download and cache an audiobook
  public async downloadAudiobook(chapter: Chapter): Promise<void> {
    if (!chapter.audio_url) return;
    
    try {
      const response = await fetch(chapter.audio_url);
      if (!response.ok) throw new Error('Failed to fetch audiobook');
      
      const blob = await response.blob();
      await this.saveChapter(chapter);
      await this.saveAudioBlob(chapter.id, blob);
      console.log(`Audiobook for ${chapter.title} cached offline.`);
    } catch (error) {
      console.error('Audiobook caching failed:', error);
      throw error;
    }
  }
}
