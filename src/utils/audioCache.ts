import { getLruEntry, setLruEntry } from './audioCacheLogic.ts';

const DB_NAME = 'layali_tts_cache_v1';
const DB_VERSION = 1;
const STORE_NAME = 'clips';
const MEMORY_CACHE_MAX_ITEMS = 80;

interface StoredAudioRecord {
  key: string;
  blob: Blob;
  mimeType: string;
  createdAt: number;
}

const memoryCache = new Map<string, Blob>();
let dbPromise: Promise<IDBDatabase | null> | null = null;

function openAudioDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'key' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

export async function getCachedAudio(key: string): Promise<Blob | null> {
  const mem = getLruEntry(memoryCache, key);
  if (mem) return mem;

  const db = await openAudioDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        const record = req.result as StoredAudioRecord | undefined;
        if (record?.blob instanceof Blob && record.blob.size > 0) {
          setLruEntry(memoryCache, key, record.blob, MEMORY_CACHE_MAX_ITEMS);
          resolve(record.blob);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function setCachedAudio(key: string, blob: Blob): Promise<void> {
  if (!(blob instanceof Blob) || blob.size === 0) return;
  setLruEntry(memoryCache, key, blob, MEMORY_CACHE_MAX_ITEMS);

  const db = await openAudioDb();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const record: StoredAudioRecord = {
        key,
        blob,
        mimeType: blob.type || 'audio/wav',
        createdAt: Date.now(),
      };
      const req = store.put(record);
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getCachedAudioCount(): Promise<number> {
  const db = await openAudioDb();
  if (!db) return memoryCache.size;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).count();
      req.onsuccess = () => resolve(req.result ?? 0);
      req.onerror = () => resolve(memoryCache.size);
    } catch {
      resolve(memoryCache.size);
    }
  });
}
