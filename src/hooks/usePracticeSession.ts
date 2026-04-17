import { useCallback, useReducer, useEffect, useState } from 'react';
import type { Question, PracticeSession, UserState, VariantState } from '../types';
import { getOrCreateUser, saveUser } from '../storage/adapters/localStorage';
import { getCuratedQuestions } from '../question-bank/curated';
import {
  drawCard, applyDrawResult, updateStreak, getStreakReward,
} from '../engine/cardCollection';
import {
  createVariantState, recordAnswer,
  getVariantDifficulty, getVariantQuestion,
} from '../engine/variantLoop';

const QUESTIONS_PER_SESSION = 10;

type Action =
  | { type: 'START_SESSION'; questions: Question[] }
  | { type: 'SUBMIT_ANSWER'; questionId: string; answer: 'A' | 'B' | 'C' | 'D' }
  | { type: 'CONTINUE' }
  | { type: 'COMPLETE_SESSION' }
  | { type: 'RESET' };

function reducer(state: PracticeSession, action: Action): PracticeSession {
  switch (action.type) {
    case 'START_SESSION':
      return {
        ...state,
        state: 'practicing',
        questions: action.questions,
        currentIndex: 0,
        answers: {},
        results: {},
        newCard: null,
        isSetComplete: false,
        errorPause: false,
      };

    case 'SUBMIT_ANSWER': {
      const q = state.questions[state.currentIndex];
      const isCorrect = action.answer === q.answer;
      return {
        ...state,
        state: 'reviewing',
        answers: { ...state.answers, [q.id]: action.answer },
        results: { ...state.results, [q.id]: isCorrect },
      };
    }

    case 'CONTINUE': {
      const nextIndex = state.currentIndex + 1;
      if (nextIndex >= state.questions.length) {
        return { ...state, state: 'complete' };
      }
      return { ...state, state: 'practicing', currentIndex: nextIndex };
    }

    case 'COMPLETE_SESSION': {
      return state;
    }

    case 'RESET':
      return initialState;

    default:
      return state;
  }
}

const initialState: PracticeSession = {
  state: 'idle',
  questions: [],
  currentIndex: 0,
  answers: {},
  results: {},
  newCard: null,
  isSetComplete: false,
  errorPause: false,
};

export interface UsePracticeSessionReturn {
  session: PracticeSession;
  user: UserState;
  variantStates: Record<string, VariantState>;
  startSession: () => void;
  submitAnswer: (answer: 'A' | 'B' | 'C' | 'D') => void;
  continueSession: () => void;
  resetSession: () => void;
  currentQuestion: Question | null;
  currentVariant: VariantState | null;
  progress: { current: number; total: number; correct: number };
  streakReward: { type: 'none' | 'mystery' | 'cards'; count: number };
  todayCompleted: boolean;
}

export function usePracticeSession(): UsePracticeSessionReturn {
  const [session, dispatch] = useReducer(reducer, initialState);
  const [user, setUser] = useState<UserState | null>(null);
  const [variantStates, setVariantStates] = useState<Record<string, VariantState>>({});
  const [streakReward, setStreakReward] = useState<{ type: 'none' | 'mystery' | 'cards'; count: number }>({ type: 'none', count: 0 });
  const [todayCompleted, setTodayCompleted] = useState(false);

  useEffect(() => {
    const u = getOrCreateUser();
    setUser(u);
    setStreakReward(getStreakReward(u));
    const today = new Date().toISOString().split('T')[0];
    setTodayCompleted(u.lastPracticeDate === today);
  }, []);

  const startSession = useCallback(() => {
    if (!user) return;
    const today = new Date().toISOString().split('T')[0];
    if (user.lastPracticeDate === today) {
      setTodayCompleted(true);
    }
    const questions = getCuratedQuestions(undefined, QUESTIONS_PER_SESSION);
    const states: Record<string, VariantState> = {};
    for (const q of questions) {
      states[q.id] = createVariantState(q);
    }
    setVariantStates(states);
    dispatch({ type: 'START_SESSION', questions });
  }, [user]);

  const submitAnswer = useCallback((answer: 'A' | 'B' | 'C' | 'D') => {
    const q = session.questions[session.currentIndex];
    if (!q) return;
    dispatch({ type: 'SUBMIT_ANSWER', questionId: q.id, answer });
    const isCorrect = answer === q.answer;
    setVariantStates(prev => {
      const current = prev[q.id];
      if (!current) return prev;
      return { ...prev, [q.id]: recordAnswer(current, isCorrect) };
    });
    if (user) {
      const updated = {
        ...user,
        totalQuestions: user.totalQuestions + 1,
        totalCorrect: isCorrect ? user.totalCorrect + 1 : user.totalCorrect,
      };
      setUser(updated);
      saveUser(updated);
    }
  }, [session, user]);

  const continueSession = useCallback(() => {
    const q = session.questions[session.currentIndex];
    if (!q) return;
    const variant = variantStates[q.id];

    if (!session.results[q.id] && variant && variant.consecutiveWrong > 0) {
      const targetDifficulty = getVariantDifficulty(
        variant.baseDifficulty,
        variant.consecutiveWrong,
      );
      if (targetDifficulty === 'pause') {
        setVariantStates(prev => ({
          ...prev,
          [q.id]: { ...prev[q.id], isPaused: true },
        }));
        return;
      }
    }

    if (session.currentIndex + 1 >= session.questions.length) {
      if (user) {
        const updatedUser = updateStreak(user);
        setUser(updatedUser);
        setStreakReward(getStreakReward(updatedUser));
        const ownedIds = Object.keys(updatedUser.cards);
        const result = drawCard(ownedIds, updatedUser);
        const finalUser = applyDrawResult(result, updatedUser);
        setUser(finalUser);
        setStreakReward(getStreakReward(finalUser));
        setTodayCompleted(true);
      }
      dispatch({ type: 'COMPLETE_SESSION' });
    } else {
      dispatch({ type: 'CONTINUE' });
    }
  }, [session, variantStates, user]);

  const resetSession = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  const currentQuestion = session.questions[session.currentIndex] ?? null;
  const currentVariant = currentQuestion ? variantStates[currentQuestion.id] ?? null : null;

  const displayQuestion = (() => {
    if (!currentQuestion) return null;
    if (!currentVariant || session.results[currentQuestion.id] !== false) return currentQuestion;
    const targetDifficulty = getVariantDifficulty(
      currentVariant.baseDifficulty,
      currentVariant.consecutiveWrong,
    );
    if (targetDifficulty === 'pause') return currentQuestion;
    return getVariantQuestion(currentQuestion, targetDifficulty);
  })();

  const progress = {
    current: session.currentIndex + 1,
    total: session.questions.length,
    correct: Object.values(session.results).filter(Boolean).length,
  };

  return {
    session,
    user: user ?? getOrCreateUser(),
    variantStates,
    startSession,
    submitAnswer,
    continueSession,
    resetSession,
    currentQuestion: displayQuestion,
    currentVariant,
    progress,
    streakReward,
    todayCompleted,
  };
}
