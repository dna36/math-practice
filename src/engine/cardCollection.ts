import type { Card, CardSet, DrawResult, UserState } from '../types';
import { saveUser } from '../storage/adapters/localStorage';

// All 20 cards defined in Phase 1
export const ALL_CARDS: Record<string, Card> = {
  // Addition set (add)
  'add-1': { id: 'add-1', name: '加法小达人', description: '20以内加法，算得又快又准！', knowledgePoint: 'add-1', set: 'add' },
  'add-2': { id: 'add-2', name: '数字小伙伴', description: '两位数加法，轻松拿下！', knowledgePoint: 'add-2', set: 'add' },
  'add-3': { id: 'add-3', name: '进位小超人', description: '进位加法有窍门！', knowledgePoint: 'add-3', set: 'add' },
  'add-4': { id: 'add-4', name: '凑十小能手', description: '凑成十再相加，巧算法！', knowledgePoint: 'add-1', set: 'add' },
  'add-5': { id: 'add-5', name: '口算小飞人', description: '不用草稿纸，直接报答案！', knowledgePoint: 'add-2', set: 'add' },
  'add-6': { id: 'add-6', name: '列竖式高手', description: '竖式计算，位位对齐！', knowledgePoint: 'add-3', set: 'add' },
  'add-7': { id: 'add-7', name: '口诀记忆王', description: '加法口诀背熟了！', knowledgePoint: 'add-1', set: 'add' },
  'add-8': { id: 'add-8', name: '心算小冠军', description: '心里算，不用手指头！', knowledgePoint: 'add-2', set: 'add' },
  'add-9': { id: 'add-9', name: '交换律达人', description: 'a+b=b+a，顺序无所谓！', knowledgePoint: 'add-1', set: 'add' },
  'add-10': { id: 'add-10', name: '连加小专家', description: '三个数连加也不怕！', knowledgePoint: 'add-2', set: 'add' },
  // Multiplication set (mul)
  'mul-1': { id: 'mul-1', name: '乘法小萌新', description: '2-5乘法口诀，新手起步！', knowledgePoint: 'mul-1', set: 'mul' },
  'mul-2': { id: 'mul-2', name: '口诀背诵家', description: '乘法口诀，背得滚瓜烂熟！', knowledgePoint: 'mul-1', set: 'mul' },
  'mul-3': { id: 'mul-3', name: '乘法学徒', description: '6-9乘法，开始挑战！', knowledgePoint: 'mul-2', set: 'mul' },
  'mul-4': { id: 'mul-4', name: '乘法进阶者', description: '大数乘法也不在话下！', knowledgePoint: 'mul-2', set: 'mul' },
  'mul-5': { id: 'mul-5', name: '乘加小混合', description: '乘法和加法混合运算！', knowledgePoint: 'mul-3', set: 'mul' },
  'mul-6': { id: 'mul-6', name: '除法预备役', description: '除法是乘法的逆运算！', knowledgePoint: 'div-1', set: 'mul' },
  'mul-7': { id: 'mul-7', name: '表内除法王', description: '表内除法，整除没问题！', knowledgePoint: 'div-1', set: 'mul' },
  'mul-8': { id: 'mul-8', name: '乘除混合侠', description: '乘除混合，看我七十二变！', knowledgePoint: 'mul-3', set: 'mul' },
  'mul-9': { id: 'mul-9', name: '除法探索者', description: '平均分，除法第一步！', knowledgePoint: 'div-1', set: 'mul' },
  'mul-10': { id: 'mul-10', name: '乘除总动员', description: '乘除法全能选手！', knowledgePoint: 'mul-3', set: 'mul' },
};

export const SET_CARDS: Record<CardSet, string[]> = {
  add: Object.keys(ALL_CARDS).filter(id => id.startsWith('add-')),
  mul: Object.keys(ALL_CARDS).filter(id => id.startsWith('mul-')),
};

export const SET_COMPLETE_THRESHOLD = 10;
export const FRAGMENTS_PER_SYNTHESIS = 5;

function todayStr(): string {
  return new Date().toISOString().split('T')[0];
}

export function isSetComplete(set: CardSet, ownedIds: string[]): boolean {
  const setIds = SET_CARDS[set];
  return setIds.every(id => ownedIds.includes(id));
}

export function drawCard(
  ownedIds: string[],
  _user: UserState,
): DrawResult {
  // Decide which set to draw from — alternate based on which set has fewer cards
  const addCount = ownedIds.filter(id => SET_CARDS.add.includes(id)).length;
  const mulCount = ownedIds.filter(id => SET_CARDS.mul.includes(id)).length;
  const targetSet: CardSet = addCount <= mulCount ? 'add' : 'mul';

  // Find missing cards in this set
  const setIds = SET_CARDS[targetSet];
  const missingIds = setIds.filter(id => !ownedIds.includes(id));

  // Already have all cards in this set — can't draw more
  if (missingIds.length === 0) {
    // Fall back to other set
    const otherSet: CardSet = targetSet === 'add' ? 'mul' : 'add';
    const otherMissing = SET_CARDS[otherSet].filter(id => !ownedIds.includes(id));
    if (otherMissing.length === 0) {
      // Both sets complete — return a fragment from a random card
      const allIds = [...SET_CARDS.add, ...SET_CARDS.mul];
      const randomId = allIds[Math.floor(Math.random() * allIds.length)];
      return { type: 'fragment', cardId: randomId };
    }
    const chosen = otherMissing[Math.floor(Math.random() * otherMissing.length)];
    return { type: 'card', cardId: chosen };
  }

  // Check if mystery card was already granted (one-time)
  // For now, draw from missing pool
  const chosenId = missingIds[Math.floor(Math.random() * missingIds.length)];

  // 20% chance to get a fragment if all cards in set are nearly complete
  const remaining = missingIds.length;
  if (remaining >= 8 && Math.random() < 0.2) {
    return { type: 'fragment', cardId: chosenId };
  }

  return { type: 'card', cardId: chosenId };
}

export function applyDrawResult(result: DrawResult, user: UserState): UserState {
  const updated = { ...user };

  if (result.type === 'card') {
    const card = { ...ALL_CARDS[result.cardId], acquiredAt: new Date().toISOString() };
    updated.cards = { ...updated.cards, [result.cardId]: card };

    // Check if set is now complete
    const set = card.set;
    const ownedIds = Object.keys(updated.cards);
    if (isSetComplete(set, ownedIds) && !result.mysteryCard) {
      // Award mystery card
      updated.mysteryCards = updated.mysteryCards + 1;
    }
  } else {
    // Fragment
    const current = updated.fragments[result.cardId] ?? 0;
    updated.fragments = { ...updated.fragments, [result.cardId]: current + 1 };

    // Check synthesis
    if ((updated.fragments[result.cardId] ?? 0) >= FRAGMENTS_PER_SYNTHESIS) {
      // Synthesize the card
      updated.fragments = { ...updated.fragments, [result.cardId]: 0 };
      const card = { ...ALL_CARDS[result.cardId], acquiredAt: new Date().toISOString() };
      updated.cards = { ...updated.cards, [result.cardId]: card };
    }
  }

  saveUser(updated);
  return updated;
}

export function updateStreak(user: UserState): UserState {
  const today = todayStr();
  const last = user.lastPracticeDate;

  let newStreak = user.streak;

  if (last === today) {
    // Already practiced today — no change
  } else if (last !== null) {
    const lastDate = new Date(last);
    const todayDate = new Date(today);
    const diffDays = Math.floor((todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      // Consecutive day
      newStreak = user.streak + 1;
    } else {
      // Streak broken
      newStreak = 1;
    }
  } else {
    // First ever practice
    newStreak = 1;
  }

  const updated = {
    ...user,
    streak: newStreak,
    lastPracticeDate: today,
    sessionsCompleted: user.sessionsCompleted + 1,
  };

  saveUser(updated);
  return updated;
}

export function getStreakReward(user: UserState): { type: 'none' | 'mystery' | 'cards'; count: number } {
  if (user.streak > 0 && user.streak % 7 === 0) {
    return { type: 'cards', count: 2 };
  }
  if (user.streak > 0 && user.streak % 3 === 0) {
    return { type: 'mystery', count: 1 };
  }
  return { type: 'none', count: 0 };
}

/**
 * Use one mystery card to acquire a specific card.
 * Returns updated user state (does NOT save — caller should save if needed).
 */
export function useMysteryCard(user: UserState, cardId: string): UserState {
  if (user.mysteryCards < 1) return user;
  if (user.cards[cardId]) return user; // already owned

  const cardDef = ALL_CARDS[cardId];
  if (!cardDef) return user;

  return {
    ...user,
    mysteryCards: user.mysteryCards - 1,
    cards: {
      ...user.cards,
      [cardId]: { ...cardDef, acquiredAt: new Date().toISOString() },
    },
  };
}
