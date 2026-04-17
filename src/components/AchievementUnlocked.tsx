import { useEffect, useRef } from 'react';
import { ACHIEVEMENTS } from '../engine/achievements';
import { playAchievement } from '../utils/sounds';

interface AchievementUnlockedProps {
  achievementIds: string[];
  onDone: () => void;
}

export function AchievementUnlocked({ achievementIds, onDone }: AchievementUnlockedProps) {
  const doneRef = useRef(false);

  useEffect(() => {
    if (achievementIds.length === 0) {
      onDone();
      return;
    }
    playAchievement();
    if (doneRef.current) return;
    doneRef.current = true;
    // Show each achievement for 2s, then auto-dismiss
    const delay = achievementIds.length * 2200 + 500;
    const id = setTimeout(onDone, delay);
    return () => clearTimeout(id);
  }, [achievementIds, onDone]);

  if (achievementIds.length === 0) return null;

  return (
    <div className="achievement-overlay" onClick={onDone}>
      <div className="achievement-content">
        <div className="achievement-header">
          <span className="achievement-trophy">🏅</span>
          <span className="achievement-title">成就解锁！</span>
        </div>

        <div className="achievement-list">
          {achievementIds.map((id, i) => {
            const ach = ACHIEVEMENTS.find(a => a.id === id);
            if (!ach) return null;
            return (
              <div
                key={id}
                className="achievement-item"
                style={{ '--delay': `${i * 0.15}s` } as React.CSSProperties}
              >
                <div className="achievement-emoji">{ach.emoji}</div>
                <div className="achievement-info">
                  <div className="achievement-name">{ach.name}</div>
                  <div className="achievement-desc">{ach.description}</div>
                </div>
              </div>
            );
          })}
        </div>

        <p className="achievement-hint">点击任意处关闭</p>
      </div>
    </div>
  );
}
