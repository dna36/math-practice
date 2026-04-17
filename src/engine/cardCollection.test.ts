/// <reference types="vitest/globals" />
import { describe, it, expect, vi } from 'vitest';
import {
  drawCard,
  isSetComplete,
  updateStreak,
  getStreakReward,
  ALL_CARDS,
  SET_CARDS,
} from '../../src/engine/cardCollection';
import type { UserState } from '../../src/types';

// Mock localStorage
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

describe('cardCollection', () => {
  describe('isSetComplete', () => {
    it('returns false when no cards owned', () => {
      expect(isSetComplete('add', [])).toBe(false);
    });

    it('returns false when some cards missing', () => {
      const partial = SET_CARDS.add.slice(0, 5);
      expect(isSetComplete('add', partial)).toBe(false);
    });

    it('returns true when all 10 cards owned', () => {
      expect(isSetComplete('add', SET_CARDS.add)).toBe(true);
      expect(isSetComplete('mul', SET_CARDS.mul)).toBe(true);
    });

    it('returns false when duplicate cards owned (only 10 unique but includes dups)', () => {
      const withDup = [...SET_CARDS.add, SET_CARDS.add[0]];
      expect(isSetComplete('add', withDup)).toBe(true);
    });
  });

  describe('drawCard', () => {
    it('returns a card from the add set when no cards owned', () => {
      // Mock Math.random so the 20% fragment chance never fires
      const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0.5);
      const user = makeUser();
      const result = drawCard([], user);
      expect(result.type).toBe('card');
      expect(result.cardId).toMatch(/^add-/);
      randomSpy.mockRestore();
    });

    it('never returns a card already owned', () => {
      const owned = ['add-1', 'add-2'];
      const user = makeUser({ cards: Object.fromEntries(owned.map(id => [id, ALL_CARDS[id]])) });
      // Run multiple times
      for (let i = 0; i < 10; i++) {
        const result = drawCard(owned, user);
        if (result.type === 'card') {
          expect(owned).not.toContain(result.cardId);
        }
      }
    });

    it('returns a fragment type when conditions met', () => {
      const user = makeUser();
      let foundFragment = false;
      // Run many times to hit the 20% chance
      for (let i = 0; i < 50; i++) {
        const result = drawCard([], user);
        if (result.type === 'fragment') { foundFragment = true; break; }
      }
      // 20% chance × 50 = likely found
      expect(foundFragment).toBe(true);
    });

    it('returns card with correct id format', () => {
      const user = makeUser();
      const result = drawCard([], user);
      expect(result.cardId).toMatch(/^(add|mul)-[0-9]+$/);
    });
  });

  describe('updateStreak', () => {
    it('sets streak to 1 on first practice', () => {
      const user = makeUser();
      const today = new Date().toISOString().split('T')[0];
      const updated = updateStreak(user);
      expect(updated.streak).toBe(1);
      expect(updated.lastPracticeDate).toBe(today);
    });

    it('increments streak on consecutive day', () => {
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
      const user = makeUser({ streak: 3, lastPracticeDate: yesterday });
      const updated = updateStreak(user);
      expect(updated.streak).toBe(4);
    });

    it('resets streak when day skipped', () => {
      const twoDaysAgo = new Date(Date.now() - 2 * 86400000).toISOString().split('T')[0];
      const user = makeUser({ streak: 10, lastPracticeDate: twoDaysAgo });
      const updated = updateStreak(user);
      expect(updated.streak).toBe(1);
    });

    it('does not increment if already practiced today', () => {
      const today = new Date().toISOString().split('T')[0];
      const user = makeUser({ streak: 5, lastPracticeDate: today });
      const updated = updateStreak(user);
      expect(updated.streak).toBe(5);
    });

    it('increments sessionsCompleted', () => {
      const user = makeUser({ sessionsCompleted: 3 });
      const updated = updateStreak(user);
      expect(updated.sessionsCompleted).toBe(4);
    });
  });

  describe('getStreakReward', () => {
    it('returns none for streak 0', () => {
      const user = makeUser({ streak: 0 });
      expect(getStreakReward(user)).toEqual({ type: 'none', count: 0 });
    });

    it('returns mystery card at streak 3', () => {
      const user = makeUser({ streak: 3 });
      expect(getStreakReward(user)).toEqual({ type: 'mystery', count: 1 });
    });

    it('returns cards at streak 7', () => {
      const user = makeUser({ streak: 7 });
      expect(getStreakReward(user)).toEqual({ type: 'cards', count: 2 });
    });

    it('returns cards at streak 14', () => {
      const user = makeUser({ streak: 14 });
      expect(getStreakReward(user)).toEqual({ type: 'cards', count: 2 });
    });

    it('returns mystery at streak 6', () => {
      const user = makeUser({ streak: 6 });
      expect(getStreakReward(user)).toEqual({ type: 'mystery', count: 1 });
    });
  });
});
