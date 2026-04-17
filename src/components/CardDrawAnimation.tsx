import { ALL_CARDS } from '../engine/cardCollection';

interface CardDrawAnimationProps {
  cardId: string;
  onDone: () => void;
}

export function CardDrawAnimation({ cardId, onDone }: CardDrawAnimationProps) {
  const card = ALL_CARDS[cardId];

  return (
    <div className="card-draw-overlay" onClick={onDone}>
      <div className="card-draw-container">
        <div className="card-draw-glow" />
        <div className={`drawn-card ${card?.set === 'mul' ? 'mul-card' : 'add-card'}`}>
          <div className="drawn-card-set">{card?.set === 'add' ? '加法套' : '乘法套'}</div>
          <div className="drawn-card-emoji">{card?.set === 'add' ? '🔢' : '✖️'}</div>
          <div className="drawn-card-name">{card?.name}</div>
          <div className="drawn-card-desc">{card?.description}</div>
        </div>
        <p className="draw-hint">点击任意处继续</p>
      </div>
    </div>
  );
}
