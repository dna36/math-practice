import type { UserState } from '../../types';

const STORAGE_KEY = 'math-practice-user';

export interface StorageAdapter {
  get(): UserState | null;
  set(state: UserState): void;
  exportAll(): string;
}

export function createLocalStorageAdapter(): StorageAdapter {
  return {
    get(): UserState | null {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        return JSON.parse(raw) as UserState;
      } catch {
        return null;
      }
    },

    set(state: UserState): void {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) {
        if (e instanceof DOMException && e.name === 'QuotaExceededError') {
          throw new Error('localStorage已满，请导出数据备份后重试');
        }
        throw e;
      }
    },

    exportAll(): string {
      const state = this.get();
      return JSON.stringify(state, null, 2);
    },
  };
}

// Singleton instance
export const storage = createLocalStorageAdapter();

export function generateUserId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getOrCreateUser(): UserState {
  const existing = storage.get();
  if (existing) return existing;

  const user: UserState = {
    userId: generateUserId(),
    streak: 0,
    lastPracticeDate: null,
    level: 1,
    cards: {},
    fragments: {},
    mysteryCards: 0,
    sessionsCompleted: 0,
    totalCorrect: 0,
    totalQuestions: 0,
  };
  storage.set(user);
  return user;
}

export function saveUser(user: UserState): void {
  storage.set(user);
}
