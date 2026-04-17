// Core data types for the math practice app

export type KnowledgePoint =
  | 'add-1' | 'add-2' | 'add-3'
  | 'sub-1' | 'sub-2' | 'sub-3'
  | 'mul-1' | 'mul-2' | 'mul-3'
  | 'div-1';

export type Difficulty = 1 | 2 | 3;

export interface Question {
  id: string;
  question: string;
  options: [string, string, string, string]; // A, B, C, D
  answer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  knowledgePoint: KnowledgePoint;
  difficulty: Difficulty;
  similar_question?: {
    question: string;
    options: [string, string, string, string];
    answer: 'A' | 'B' | 'C' | 'D';
    explanation: string;
  };
}

export type CardSet = 'add' | 'mul';

export interface Card {
  id: string;          // e.g. 'add-1', 'add-2', ...
  name: string;
  description: string;
  knowledgePoint: KnowledgePoint;
  set: CardSet;
  acquiredAt?: string; // ISO date string
  isFragment?: boolean;
  fragments?: number;  // 0-4
}

export interface UserState {
  userId: string;
  streak: number;
  lastPracticeDate: string | null; // YYYY-MM-DD
  level: number;
  xp: number;                  // experience points accumulated
  cards: Record<string, Card>;
  fragments: Record<string, number>; // cardId -> fragment count
  mysteryCards: number;
  sessionsCompleted: number;
  totalCorrect: number;
  totalQuestions: number;
  achievements: string[]; // unlocked achievement IDs
}

export type SessionState = 'idle' | 'practicing' | 'reviewing' | 'complete';

export interface PracticeSession {
  state: SessionState;
  questions: Question[];
  currentIndex: number;
  answers: Record<string, 'A' | 'B' | 'C' | 'D'>;
  results: Record<string, boolean>;
  newCard: Card | null;
  isSetComplete: boolean;
  errorPause: boolean;
}

export interface DrawResult {
  type: 'card' | 'fragment';
  cardId: string;
  setComplete?: boolean;
  mysteryCard?: boolean;
}

export interface VariantState {
  consecutiveWrong: number;
  baseDifficulty: Difficulty;
  isPaused: boolean;
  attempts: number;
}

