import type { UserState } from '../types';
import { ALL_CARDS, SET_CARDS } from './cardCollection';
import { saveUser } from '../storage/adapters/localStorage';

export interface Achievement {
  id: string;
  name: string;
  description: string;
  emoji: string;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_correct',     name: '初次答对',    description: '答对第一道题',                 emoji: '🌟' },
  { id: 'streak_3',          name: '三天打卡',    description: '连续练习3天',                  emoji: '🔥' },
  { id: 'streak_7',          name: '一周坚持',    description: '连续练习7天',                  emoji: '🏆' },
  { id: 'set_complete_add',  name: '加法大师',    description: '集齐全套加法卡牌',               emoji: '➕' },
  { id: 'set_complete_mul',  name: '乘法大师',    description: '集齐全套乘法卡牌',               emoji: '✖️' },
  { id: 'all_cards',         name: '卡牌收藏家',   description: '集齐全部20张卡牌',               emoji: '🎴' },
  { id: 'level_5',           name: '五级学者',     description: '等级达到5级',                    emoji: '📚' },
  { id: 'total_100',         name: '百题答人',     description: '累计答对100道题',                emoji: '💯' },
];

export const ACHIEVEMENT_IDS = ACHIEVEMENTS.map(a => a.id);

export function checkAchievements(_prev: UserState, next: UserState): string[] {
  const newlyUnlocked: string[] = [];

  const has = (id: string) => next.achievements.includes(id);

  if (!has('first_correct') && next.totalCorrect >= 1) {
    newlyUnlocked.push('first_correct');
  }
  if (!has('streak_3') && next.streak >= 3) {
    newlyUnlocked.push('streak_3');
  }
  if (!has('streak_7') && next.streak >= 7) {
    newlyUnlocked.push('streak_7');
  }
  if (!has('set_complete_add')) {
    const addOwned = SET_CARDS.add.filter(id => id in next.cards);
    if (addOwned.length === SET_CARDS.add.length) {
      newlyUnlocked.push('set_complete_add');
    }
  }
  if (!has('set_complete_mul')) {
    const mulOwned = SET_CARDS.mul.filter(id => id in next.cards);
    if (mulOwned.length === SET_CARDS.mul.length) {
      newlyUnlocked.push('set_complete_mul');
    }
  }
  if (!has('all_cards')) {
    const allOwned = Object.keys(next.cards).length;
    if (allOwned >= Object.keys(ALL_CARDS).length) {
      newlyUnlocked.push('all_cards');
    }
  }
  if (!has('level_5') && next.level >= 5) {
    newlyUnlocked.push('level_5');
  }
  if (!has('total_100') && next.totalCorrect >= 100) {
    newlyUnlocked.push('total_100');
  }

  return newlyUnlocked;
}

export function unlockAchievements(
  user: UserState,
  ids: string[],
): UserState {
  if (ids.length === 0) return user;
  const updated = {
    ...user,
    achievements: [...new Set([...user.achievements, ...ids])],
  };
  saveUser(updated);
  return updated;
}
