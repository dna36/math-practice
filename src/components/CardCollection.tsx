import { useState } from 'react';
import type { UserState } from '../types';
import { ALL_CARDS, SET_CARDS } from '../engine/cardCollection';

interface CardCollectionProps {
  user: UserState;
  onClose: () => void;
  newCardId?: string | null;
}

type Tab = 'all' | 'add' | 'mul' | 'fragments';

export function CardCollection({ user, onClose, newCardId }: CardCollectionProps) {
  const [tab, setTab] = useState<Tab>('all');

  const tabs: Array<{ key: Tab; label: string }> = [
    { key: 'all', label: '全部' },
    { key: 'add', label: '加法套' },
    { key: 'mul', label: '乘法套' },
    { key: 'fragments', label: '碎片' },
  ];

  const filterCards = (): string[] => {
    const allIds = Object.keys(ALL_CARDS);
    if (tab === 'fragments') {
      return allIds; // show all with fragment counts
    }
    if (tab === 'add') return SET_CARDS.add;
    if (tab === 'mul') return SET_CARDS.mul;
    return allIds;
  };

  const visibleIds = filterCards();

  return (
    <div className="collection-overlay">
      <div className="collection-panel">
        {/* Header */}
        <div className="collection-header">
          <h2 className="collection-title">卡牌图鉴</h2>
          <button className="close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        {/* Tabs */}
        <div className="collection-tabs">
          {tabs.map(t => (
            <button
              key={t.key}
              className={`tab-btn ${tab === t.key ? 'active' : ''}`}
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Collection grid */}
        <div className="collection-grid">
          {visibleIds.map(id => {
            const card = ALL_CARDS[id];
            const owned = !!user.cards[id];
            const fragmentCount = user.fragments[id] ?? 0;
            const isNew = id === newCardId;

            if (tab === 'fragments') {
              if (fragmentCount === 0 && !owned) return null;
              return (
                <div key={id} className={`card-item ${owned ? 'owned' : 'fragment-only'}`}>
                  <div className="card-visual">
                    {owned ? (
                      <div className="card-front owned-card">
                        <div className="card-set-badge">{card.set === 'add' ? '➕' : '✖️'}</div>
                        <div className="card-name-small">{card.name}</div>
                      </div>
                    ) : (
                      <div className="card-front silhouette-card">
                        <div className="silhouette-count">
                          <span className="silhouette-num">{fragmentCount}</span>
                          <span className="silhouette-denom">/5</span>
                        </div>
                        <div className="fragment-bar">
                          <div
                            className="fragment-fill"
                            style={{ width: `${(fragmentCount / 5) * 100}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="card-item-name">{owned ? card.name : `??`}</div>
                  {isNew && <div className="new-badge">NEW</div>}
                </div>
              );
            }

            return (
              <div
                key={id}
                className={`card-item ${owned ? 'owned' : 'not-owned'} ${isNew ? 'is-new' : ''}`}
              >
                <div className="card-visual">
                  {owned ? (
                    <div className={`card-front owned-card ${card.set === 'mul' ? 'mul-card' : 'add-card'}`}>
                      <div className="card-set-badge">
                        {card.set === 'add' ? '➕' : '✖️'}
                      </div>
                      <div className="card-emoji-large">
                        {card.set === 'add' ? '🔢' : '✖️'}
                      </div>
                      <div className="card-name">{card.name}</div>
                      <div className="card-desc">{card.description}</div>
                    </div>
                  ) : (
                    <div className="card-front silhouette">
                      <div className="silhouette-q">?</div>
                      <div className="silhouette-hint">集齐后可见</div>
                    </div>
                  )}
                </div>
                <div className="card-item-name">{owned ? card.name : '???'}</div>
                {isNew && <div className="new-badge">NEW</div>}
              </div>
            );
          })}
        </div>

        {/* Mystery cards */}
        {user.mysteryCards > 0 && (
          <div className="mystery-section">
            <div className="mystery-card">
              <div className="mystery-glow">⭐</div>
              <div className="mystery-info">
                <span className="mystery-name">神秘万能卡</span>
                <span className="mystery-count">× {user.mysteryCards}</span>
              </div>
              <p className="mystery-desc">集齐任意一套可获得，可补齐任意缺失卡牌！</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
