import type { UserState } from '../../types';

const STORAGE_KEY = 'math-practice-user';

export interface StorageAdapter {
  get(): UserState | null;
  set(state: UserState): void;
  exportAll(): string;
  importData(json: string): { success: boolean; error?: string };
  resetAll(): void;
}

function isValidUserState(raw: unknown): raw is UserState {
  if (typeof raw !== 'object' || raw === null) return false;
  const u = raw as Record<string, unknown>;
  return (
    typeof u.userId === 'string' &&
    typeof u.streak === 'number' &&
    typeof u.level === 'number' &&
    typeof u.xp === 'number' &&
    typeof u.cards === 'object' &&
    typeof u.fragments === 'object' &&
    typeof u.mysteryCards === 'number' &&
    typeof u.sessionsCompleted === 'number' &&
    typeof u.totalCorrect === 'number' &&
    typeof u.totalQuestions === 'number' &&
    Array.isArray(u.achievements)
  );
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

    importData(json: string): { success: boolean; error?: string } {
      try {
        const raw = JSON.parse(json);
        if (!isValidUserState(raw)) {
          return { success: false, error: '数据格式不正确，无法导入' };
        }
        // Migrate old saves without xp/achievements fields
        const migrated: UserState = {
          ...raw,
          xp: raw.xp ?? 0,
          achievements: raw.achievements ?? [],
        };
        this.set(migrated);
        return { success: true };
      } catch {
        return { success: false, error: 'JSON 解析失败，请检查文件内容' };
      }
    },

    resetAll(): void {
      localStorage.removeItem(STORAGE_KEY);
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
    xp: 0,
    cards: {},
    fragments: {},
    mysteryCards: 0,
    sessionsCompleted: 0,
    totalCorrect: 0,
    totalQuestions: 0,
    achievements: [],
  };
  storage.set(user);
  return user;
}

export function saveUser(user: UserState): void {
  storage.set(user);
}
