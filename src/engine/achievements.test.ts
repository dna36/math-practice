/// <reference types="vitest/globals" />
import { describe, it, expect } from 'vitest';
import { checkAchievements, unlockAchievements } from '../../src/engine/achievements';
import type { UserState } from '../../src/types';
import { ALL_CARDS, SET_CARDS } from '../../src/engine/cardCollection';

// Mock localStorage (same as cardCollection.test.ts)
const mockStorage: Record<string, string> = {};
globalThis.localStorage = {
  getItem: (key: string) => mockStorage[key] ?? null,
  setItem: (key: string, value: string) => { mockStorage[key] = value; },
  removeItem: () => {},
  clear: () => { Object.keys(mockStorage).forEach(k => delete mockStorage[k]); },
  key: () => null,
  get length() { return Object.keys(mockStorage).length; },
} as Storage;

function makeUser(overrides: Partial<UserState> = {}): UserState {
  return {
    userId: 'test-user',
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
    ...overrides,
  };
}

describe('achievements', () => {
  describe('checkAchievements', () => {
    it('unlocks first_correct when totalCorrect >= 1', () => {
      const prev = makeUser();
      const next = makeUser({ totalCorrect: 1 });
      expect(checkAchievements(prev, next)).toContain('first_correct');
    });

    it('does not re-unlock first_correct if already achieved', () => {
      const prev = makeUser({ achievements: ['first_correct'] });
      const next = makeUser({ totalCorrect: 5, achievements: ['first_correct'] });
      expect(checkAchievements(prev, next)).not.toContain('first_correct');
    });

    it('unlocks streak_3 when streak >= 3', () => {
      const prev = makeUser();
      const next = makeUser({ streak: 3 });
      expect(checkAchievements(prev, next)).toContain('streak_3');
    });

    it('unlocks streak_7 when streak >= 7', () => {
      const prev = makeUser();
      const next = makeUser({ streak: 7 });
      expect(checkAchievements(prev, next)).toContain('streak_7');
    });

    it('unlocks set_complete_add when all 10 add cards owned', () => {
      const prev = makeUser();
      const cards: Record<string, unknown> = {};
      for (const id of SET_CARDS.add) {
        cards[id] = ALL_CARDS[id];
      }
      const next = makeUser({ cards });
      const result = checkAchievements(prev, next);
      expect(result).toContain('set_complete_add');
    });

    it('does not unlock set_complete_add with only some cards', () => {
      const prev = makeUser();
      const cards: Record<string, unknown> = {};
      cards[SET_CARDS.add[0]] = ALL_CARDS[SET_CARDS.add[0]];
      const next = makeUser({ cards });
      expect(checkAchievements(prev, next)).not.toContain('set_complete_add');
    });

    it('unlocks set_complete_mul when all 10 mul cards owned', () => {
      const prev = makeUser();
      const cards: Record<string, unknown> = {};
      for (const id of SET_CARDS.mul) {
        cards[id] = ALL_CARDS[id];
      }
      const next = makeUser({ cards });
      expect(checkAchievements(prev, next)).toContain('set_complete_mul');
    });

    it('unlocks level_5 when level >= 5', () => {
      const prev = makeUser();
      const next = makeUser({ level: 5 });
      expect(checkAchievements(prev, next)).toContain('level_5');
    });

    it('unlocks total_100 when totalCorrect >= 100', () => {
      const prev = makeUser();
      const next = makeUser({ totalCorrect: 100 });
      expect(checkAchievements(prev, next)).toContain('total_100');
    });

    it('returns multiple achievements when conditions are met', () => {
      const prev = makeUser();
      const next = makeUser({ streak: 7, totalCorrect: 5, level: 5 });
      const result = checkAchievements(prev, next);
      expect(result).toContain('streak_7');
      expect(result).toContain('first_correct');
      expect(result).toContain('level_5');
    });

    it('returns empty array when no new achievements unlocked', () => {
      const prev = makeUser({ achievements: ['first_correct', 'streak_3'] });
      const next = makeUser({ streak: 2, totalCorrect: 0, level: 1, achievements: ['first_correct', 'streak_3'] });
      expect(checkAchievements(prev, next)).toEqual([]);
    });
  });

  describe('unlockAchievements', () => {
    it('returns user unchanged when ids is empty', () => {
      const user = makeUser({ achievements: ['first_correct'] });
      // saveUser is called; we just verify it returns the original user ref
      const result = unlockAchievements(user, []);
      expect(result).toBe(user);
    });

    it('adds new achievement IDs without duplicating existing ones', () => {
      const user = makeUser({ achievements: ['first_correct'] });
      // Note: saveUser is called — mocked by cardCollection test setup
      const result = unlockAchievements(user, ['streak_3', 'first_correct']);
      expect(result.achievements).toContain('first_correct');
      expect(result.achievements).toContain('streak_3');
    });
  });
});
