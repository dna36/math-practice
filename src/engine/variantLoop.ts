import type { Difficulty, Question, VariantState } from '../types';
export type { VariantState } from '../types';

export const VARIANT_PAUSE_THRESHOLD = 3; // consecutive wrong attempts to pause

export function getVariantDifficulty(current: Difficulty, consecutiveWrong: number): Difficulty | 'pause' {
  if (consecutiveWrong === 0) return current;

  if (consecutiveWrong >= VARIANT_PAUSE_THRESHOLD) {
    return 'pause';
  }

  // Reduce by 0.5 per wrong attempt (minimum 1)
  const reduced = Math.max(1, current - Math.ceil(consecutiveWrong * 0.5)) as Difficulty;
  return reduced;
}

export function createVariantState(question: Question): VariantState {
  return {
    consecutiveWrong: 0,
    baseDifficulty: question.difficulty,
    isPaused: false,
    attempts: 0,
  };
}

export function recordAnswer(
  state: VariantState,
  isCorrect: boolean,
): VariantState {
  if (isCorrect) {
    return {
      ...state,
      consecutiveWrong: 0,
      attempts: state.attempts + 1,
    };
  }

  const newConsecutive = state.consecutiveWrong + 1;
  const difficulty = getVariantDifficulty(state.baseDifficulty, newConsecutive);

  return {
    ...state,
    consecutiveWrong: newConsecutive,
    isPaused: difficulty === 'pause',
    attempts: state.attempts + 1,
  };
}

export function getPauseMessage(): string {
  return '这个知识点我们明天再挑战！今天已经很努力了！';
}

export function getVariantQuestion(question: Question, targetDifficulty: Difficulty): Question {
  // Phase 1: Use the bundled similar_question if available
  if (question.similar_question && targetDifficulty < question.difficulty) {
    return {
      ...question,
      question: question.similar_question.question,
      options: question.similar_question.options,
      answer: question.similar_question.answer,
      explanation: question.similar_question.explanation,
      difficulty: Math.max(1, targetDifficulty) as Difficulty,
    };
  }

  // Fallback: same question (Phase 1 only)
  return question;
}
