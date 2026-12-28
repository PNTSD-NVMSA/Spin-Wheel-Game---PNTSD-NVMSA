import type {
  ChallengeItem,
  GameScreen,
  OfficeId,
  PrizeOutcome,
  SecondChanceOption,
  SpinHistoryEntry,
} from '../types/game';

const DB_NAME = 'nvmsa-spin-wheel-db';
const DB_VERSION = 1;
const STORE_NAME = 'app-state';
const LS_PREFIX = 'nvmsa_wheel_';

export const STORAGE_KEYS = {
  PREFERENCES: 'preferences',
  SESSION: 'session',
  CHALLENGE_BANK: 'challenge-bank',
} as const;

export interface PersistedPreferences {
  muted: boolean;
  updatedAt: number;
}

export interface PersistedSession {
  screen: GameScreen;
  rotation: number;
  usedChallengeIds: string[];
  history: SpinHistoryEntry[];
  lastChallenge: ChallengeItem | null;
  updatedAt: number;
}

export interface PersistedChallengeBank {
  version: string;
  challengesByOffice: Record<OfficeId, ChallengeItem[]>;
  secondChanceOptions: SecondChanceOption[];
  prizeOutcomes: PrizeOutcome[];
  updatedAt: number;
}

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function writeLocalStorageFallback<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(`${LS_PREFIX}${key}`, JSON.stringify(value));
  } catch {
    // Ignore storage quota / privacy mode errors gracefully
  }
}

function readLocalStorageFallback<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(`${LS_PREFIX}${key}`);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function savePersistedValue<T>(key: string, value: T): Promise<void> {
  // Mirror lightweight copy in localStorage for instant resilience if IDB is blocked
  writeLocalStorageFallback(key, value);

  const db = await openDatabase();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(value, key);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
      tx.onabort = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function loadPersistedValue<T>(key: string): Promise<T | null> {
  const db = await openDatabase();
  if (db) {
    const fromIdb = await new Promise<T | null>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(key);
        req.onsuccess = () => {
          db.close();
          resolve((req.result as T | undefined) ?? null);
        };
        req.onerror = () => {
          db.close();
          resolve(null);
        };
      } catch {
        db.close();
        resolve(null);
      }
    });
    if (fromIdb !== null) {
      return fromIdb;
    }
  }

  return readLocalStorageFallback<T>(key);
}

/**
 * Synchronous read from localStorage fallback for zero-flash initial state
 * (such as sound mute preference on boot).
 */
export function readSyncFallback<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  return readLocalStorageFallback<T>(key);
}
