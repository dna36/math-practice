import type { UserState } from '../types';
import { SET_CARDS } from '../engine/cardCollection';
import { storage } from '../storage/adapters/localStorage';

interface HomeScreenProps {
  user: UserState;
  streakReward: { type: string; count: number };
  todayCompleted: boolean;
  onStart: () => void;
  onOpenCollection: () => void;
}

export function HomeScreen({ user, streakReward, todayCompleted, onStart, onOpenCollection }: HomeScreenProps) {
  const addCards = Object.keys(user.cards).filter(id => SET_CARDS.add.includes(id)).length;
  const mulCards = Object.keys(user.cards).filter(id => SET_CARDS.mul.includes(id)).length;

  const handleExport = () => {
    const data = storage.exportAll();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'math-practice-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="home-screen">
      {/* Streak banner */}
      <div className="streak-banner">
        <span className="flame-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="#FF922B">
            <path d="M12 2C12 2 7 7 7 12C7 14.76 9.24 17 12 17C14.76 17 17 14.76 17 12C17 7 12 2 12 2ZM12 15C10.34 15 9 13.66 9 12C9 10.34 10.34 8.5 12 7C13.66 8.5 15 10.34 15 12C15 13.66 13.66 15 12 15ZM5 20C5 20 4 21 4 22C4 22 8 21 12 21C16 21 20 22 20 22C20 21 19 20 19 20C19 20 17 20 12 20C7 20 5 20 5 20Z"/>
          </svg>
        </span>
        <span className="streak-number">{user.streak}</span>
        <span className="streak-label">天连续打卡</span>
      </div>

      {/* Streak reward badge */}
      {streakReward.type !== 'none' && (
        <div className="streak-reward-badge">
          <span className="reward-icon">
            {streakReward.type === 'mystery' ? '⭐' : '🌟'}
          </span>
          <span>连续{user.streak}天奖励：{streakReward.type === 'mystery' ? '神秘卡牌×1' : '随机卡牌×2'}！</span>
        </div>
      )}

      {/* Level badge */}
      <div className="level-badge">
        <span className="level-crown">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="#F5A623">
            <path d="M5 16L3 5L8.5 10L12 4L15.5 10L21 5L19 16H5Z"/>
            <rect x="5" y="17" width="14" height="2" rx="1"/>
          </svg>
        </span>
        <span className="level-text">Lv.{user.level}</span>
      </div>

      {/* Start button */}
      <button
        className={`start-btn ${todayCompleted ? 'completed' : ''}`}
        onClick={onStart}
      >
        {todayCompleted ? '再练一次 ✨' : '开始练习 🎯'}
      </button>

      {/* Today's progress hint */}
      {todayCompleted && (
        <p className="today-hint">今天已完成练习，继续加油！</p>
      )}

      {/* Card sets preview */}
      <div className="card-sets-preview">
        <div className="card-set-row" onClick={onOpenCollection}>
          <div className="set-icon add">➕</div>
          <div className="set-info">
            <div className="set-name">加法套</div>
            <div className="set-progress">
              <div
                className="set-bar"
                style={{ width: `${(addCards / 10) * 100}%` }}
              />
            </div>
            <div className="set-count">{addCards}/10张</div>
          </div>
        </div>

        <div className="card-set-row" onClick={onOpenCollection}>
          <div className="set-icon mul">✖️</div>
          <div className="set-info">
            <div className="set-name">乘法套</div>
            <div className="set-progress">
              <div
                className="set-bar"
                style={{ width: `${(mulCards / 10) * 100}%` }}
              />
            </div>
            <div className="set-count">{mulCards}/10张</div>
          </div>
        </div>
      </div>

      {/* Recent cards */}
      {Object.keys(user.cards).length > 0 && (
        <div className="recent-cards">
          <p className="section-title">最近获得的卡牌</p>
          <div className="recent-card-row">
            {Object.values(user.cards)
              .sort((a, b) => (b.acquiredAt ?? '').localeCompare(a.acquiredAt ?? ''))
              .slice(0, 3)
              .map(card => (
                <div key={card.id} className="recent-card-mini">
                  <div className="card-silhouette">
                    <div className="card-emoji">
                      {card.set === 'add' ? '🔢' : '✖️'}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Mystery cards */}
      {user.mysteryCards > 0 && (
        <div className="mystery-badge">
          <span className="mystery-icon">⭐</span>
          神秘卡牌 × {user.mysteryCards}
        </div>
      )}

      {/* Stats */}
      <div className="stats-row">
        <div className="stat">
          <span className="stat-num">{user.totalCorrect}</span>
          <span className="stat-label">答对</span>
        </div>
        <div className="stat">
          <span className="stat-num">{user.sessionsCompleted}</span>
          <span className="stat-label">练习次数</span>
        </div>
        <div className="stat">
          <span className="stat-num">{Object.keys(user.cards).length}</span>
          <span className="stat-label">卡牌收集</span>
        </div>
      </div>

      {/* Export button */}
      <button className="export-btn" onClick={handleExport}>
        导出数据备份
      </button>
    </div>
  );
}
