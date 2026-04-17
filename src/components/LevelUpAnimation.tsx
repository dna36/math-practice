import { useEffect, useRef } from 'react';
import { playLevelUp } from '../utils/sounds';

interface LevelUpAnimationProps {
  newLevel: number;
  onDone: () => void;
}

export function LevelUpAnimation({ newLevel, onDone }: LevelUpAnimationProps) {
  const doneRef = useRef(false);

  useEffect(() => {
    playLevelUp();
    if (doneRef.current) return;
    doneRef.current = true;
    const id = setTimeout(onDone, 3000);
    return () => clearTimeout(id);
  }, [onDone]);

  return (
    <div className="levelup-overlay" onClick={onDone}>
      <div className="levelup-content">
        {/* Star burst */}
        <div className="levelup-stars" aria-hidden="true">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="levelup-star"
              style={{
                '--angle': `${i * 30}deg`,
                '--delay': `${i * 0.05}s`,
              } as React.CSSProperties}
            />
          ))}
        </div>

        <div className="levelup-badge">
          <div className="levelup-crown">
            <svg width="56" height="56" viewBox="0 0 24 24" fill="#F5A623">
              <path d="M5 16L3 5L8.5 10L12 4L15.5 10L21 5L19 16H5Z"/>
              <rect x="5" y="17" width="14" height="2" rx="1"/>
            </svg>
          </div>
          <div className="levelup-label">LEVEL UP!</div>
          <div className="levelup-number">{newLevel}</div>
          <div className="levelup-sub">恭喜升级！继续加油！</div>
        </div>

        <p className="levelup-hint">点击任意处继续</p>
      </div>
    </div>
  );
}
