import { useState } from 'react';
import type { Question, VariantState } from '../types';
import { getPauseMessage } from '../engine/variantLoop';

interface PracticeScreenProps {
  question: Question;
  variantState: VariantState | null;
  progress: { current: number; total: number; correct: number };
  sessionState: 'practicing' | 'reviewing' | 'complete';
  result: boolean | null;
  isPaused: boolean;
  onAnswer: (answer: 'A' | 'B' | 'C' | 'D') => void;
  onContinue: () => void;
  onQuit: () => void;
}

const OPTION_LABELS: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D'];

export function PracticeScreen({
  question,
  progress,
  sessionState,
  result,
  isPaused,
  onAnswer,
  onContinue,
  onQuit,
}: PracticeScreenProps) {
  const [selected, setSelected] = useState<'A' | 'B' | 'C' | 'D' | null>(null);
  const [answered, setAnswered] = useState(false);

  const handleSelect = (option: 'A' | 'B' | 'C' | 'D') => {
    if (answered) return;
    setSelected(option);
    setAnswered(true);
    onAnswer(option);
  };

  const handleContinue = () => {
    setSelected(null);
    setAnswered(false);
    onContinue();
  };

  const isCorrect = result === true;

  if (isPaused) {
    return (
      <div className="practice-screen">
        <div className="pause-card">
          <div className="pause-emoji">😴</div>
          <h2 className="pause-title">休息一下！</h2>
          <p className="pause-message">{getPauseMessage()}</p>
          <button className="pause-continue-btn" onClick={handleContinue}>
            继续下一题 →
          </button>
        </div>
      </div>
    );
  }

  if (sessionState === 'complete') {
    return (
      <div className="practice-screen">
        <div className="complete-card">
          <div className="complete-emoji">🎉</div>
          <h2 className="complete-title">太棒了！</h2>
          <p className="complete-sub">今天的练习已完成！</p>
          <div className="complete-stats">
            <span className="complete-correct">
              答对 {progress.correct}/{progress.total} 题
            </span>
          </div>
          <p className="complete-hint">回到主页看看抽到了什么卡！</p>
          <button className="complete-btn" onClick={onQuit}>
            返回主页 🏠
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="practice-screen">
      <div className="progress-header">
        <div className="progress-bar-wrap">
          <div
            className="progress-bar-fill"
            style={{ width: `${(progress.current / progress.total) * 100}%` }}
          />
        </div>
        <div className="progress-text">
          第 {progress.current}/{progress.total} 题 · 答对 {progress.correct} 题
        </div>
      </div>

      <div className="question-card">
        <div className="knowledge-tag">
          {question.knowledgePoint}
        </div>
        <p className="question-text">{question.question}</p>

        <div className="options-list">
          {question.options.map((opt, i) => {
            const label = OPTION_LABELS[i];
            let cls = 'option-btn';
            if (answered) {
              if (label === question.answer) cls += ' correct';
              else if (label === selected) cls += ' wrong';
            } else {
              if (label === selected) cls += ' selected';
            }
            return (
              <button
                key={label}
                className={cls}
                onClick={() => handleSelect(label)}
                disabled={answered}
              >
                <span className="option-label">{label}.</span>
                <span className="option-text">{opt}</span>
                {answered && label === question.answer && (
                  <span className="option-icon correct-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#51CF66" strokeWidth="3">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  </span>
                )}
                {answered && label === selected && label !== question.answer && (
                  <span className="option-icon wrong-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FF922B" strokeWidth="3">
                      <line x1="18" y1="6" x2="6" y2="18"/>
                      <line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {answered && (
          <div className={`feedback ${isCorrect ? 'feedback-correct' : 'feedback-wrong'}`}>
            <p className="feedback-title">
              {isCorrect ? '✓ 答对啦！' : '哦，差一点！'}
            </p>
            <p className="feedback-explanation">{question.explanation}</p>
            <button className="feedback-continue-btn" onClick={handleContinue}>
              {isCorrect ? '继续下一题 →' : '看看下一题 →'}
            </button>
          </div>
        )}
      </div>

      <button className="quit-btn" onClick={onQuit}>
        退出练习
      </button>
    </div>
  );
}
