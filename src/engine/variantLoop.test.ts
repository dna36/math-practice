import { describe, it, expect } from 'vitest';
import {
  getVariantDifficulty,
  createVariantState,
  recordAnswer,
  getPauseMessage,
  getVariantQuestion,
  VARIANT_PAUSE_THRESHOLD,
} from '../../src/engine/variantLoop';
import type { Question, VariantState } from '../../src/types';

function makeQuestion(overrides: Partial<Question> = {}): Question {
  return {
    id: 'test-q',
    question: '2 + 3 = ?',
    options: ['3', '4', '5', '6'],
    answer: 'C',
    explanation: '2+3=5',
    knowledgePoint: 'add-1',
    difficulty: 1,
    similar_question: {
      question: '1 + 1 = ?',
      options: ['1', '2', '3', '4'],
      answer: 'B',
      explanation: '1+1=2',
    },
    ...overrides,
  };
}

function makeVariant(overrides: Partial<VariantState> = {}): VariantState {
  return {
    consecutiveWrong: 0,
    baseDifficulty: 3,
    isPaused: false,
    attempts: 0,
    ...overrides,
  };
}

describe('variantLoop', () => {
  describe('VARIANT_PAUSE_THRESHOLD', () => {
    it('is 3', () => {
      expect(VARIANT_PAUSE_THRESHOLD).toBe(3);
    });
  });

  describe('getVariantDifficulty', () => {
    it('returns current difficulty when no wrong answers', () => {
      expect(getVariantDifficulty(2, 0)).toBe(2);
      expect(getVariantDifficulty(3, 0)).toBe(3);
    });

    it('reduces difficulty by 0.5 per wrong (rounded up) when below threshold', () => {
      // 1 wrong: ceil(1*0.5) = 1, so 3-1 = 2
      expect(getVariantDifficulty(3, 1)).toBe(2);
      // 2 wrong: ceil(2*0.5) = 1, so 3-1 = 2
      expect(getVariantDifficulty(3, 2)).toBe(2);
    });

    it('returns pause at threshold', () => {
      expect(getVariantDifficulty(3, VARIANT_PAUSE_THRESHOLD)).toBe('pause');
      expect(getVariantDifficulty(3, 5)).toBe('pause');
    });

    it('never goes below difficulty 1', () => {
      expect(getVariantDifficulty(1, 1)).toBe(1);
      expect(getVariantDifficulty(1, 2)).toBe(1);
      expect(getVariantDifficulty(1, 3)).toBe('pause');
    });
  });

  describe('createVariantState', () => {
    it('initializes with 0 consecutive wrong', () => {
      const q = makeQuestion({ difficulty: 2 });
      const state = createVariantState(q);
      expect(state.consecutiveWrong).toBe(0);
      expect(state.baseDifficulty).toBe(2);
      expect(state.isPaused).toBe(false);
      expect(state.attempts).toBe(0);
    });
  });

  describe('recordAnswer', () => {
    it('resets consecutiveWrong on correct answer', () => {
      const state = makeVariant({ consecutiveWrong: 2 });
      const updated = recordAnswer(state, true);
      expect(updated.consecutiveWrong).toBe(0);
      expect(updated.attempts).toBe(1);
      expect(updated.isPaused).toBe(false);
    });

    it('increments consecutiveWrong on wrong answer', () => {
      const state = makeVariant({ consecutiveWrong: 0 });
      const updated = recordAnswer(state, false);
      expect(updated.consecutiveWrong).toBe(1);
      expect(updated.attempts).toBe(1);
      expect(updated.isPaused).toBe(false);
    });

    it('sets isPaused when threshold reached', () => {
      const state = makeVariant({ consecutiveWrong: 2 }); // 2 wrong, next = 3
      const updated = recordAnswer(state, false);
      expect(updated.consecutiveWrong).toBe(3);
      expect(updated.isPaused).toBe(true);
      expect(updated.attempts).toBe(1);
    });

    it('accumulates attempts across answers', () => {
      let state = makeVariant({ attempts: 0 });
      state = recordAnswer(state, false);
      state = recordAnswer(state, false);
      state = recordAnswer(state, true);
      expect(state.attempts).toBe(3);
    });
  });

  describe('getPauseMessage', () => {
    it('returns the Chinese pause message', () => {
      expect(getPauseMessage()).toBe('这个知识点我们明天再挑战！今天已经很努力了！');
    });
  });

  describe('getVariantQuestion', () => {
    it('returns similar_question when target difficulty is lower', () => {
      const q = makeQuestion({ difficulty: 2 });
      const variant = getVariantQuestion(q, 1);
      expect(variant.question).toBe('1 + 1 = ?');
      expect(variant.answer).toBe('B');
      expect(variant.difficulty).toBe(1);
    });

    it('returns original question when no similar_question available', () => {
      const q = makeQuestion({ similar_question: undefined });
      const variant = getVariantQuestion(q, 1);
      expect(variant).toBe(q);
    });

    it('returns original question when target difficulty is not lower', () => {
      const q = makeQuestion();
      const variant = getVariantQuestion(q, 3);
      expect(variant).toBe(q);
    });

    it('clamps difficulty to minimum 1 in variant', () => {
      const q = makeQuestion({ difficulty: 3 });
      const variant = getVariantQuestion(q, 1);
      expect(variant.difficulty).toBe(1);
    });
  });
});
