import { useState } from 'react';
import { ScoreBreakdown, won } from './ui.jsx';

export default function RecommendationCard({ item, weights, onSelect, onReject }) {
  const [open, setOpen] = useState(false);
  const { rank, menu, restaurant, reason, notices, score, breakdown } = item;

  return (
    <article className={`card rec rank-${rank}`}>
      <div className="rec-top">
        <span className="rank">{rank}</span>
        <div className="rec-title">
          <h3>{menu.name}</h3>
          <p className="muted">{restaurant.name} · {restaurant.category}</p>
        </div>
        <span className="score" title="추천 점수">{Math.round(score)}<small>점</small></span>
      </div>

      <p className="meta-line">
        <strong>{won(menu.price)}</strong>
        <span>도보 {restaurant.walkingMinutes}분</span>
        {menu.nutrition && <span>{menu.nutrition.kcal}kcal</span>}
        <span>★ {restaurant.rating}</span>
      </p>

      <p className="reason">{reason}</p>
      {notices.map((n) => <p key={n} className="notice">{n}</p>)}

      <button className="link small" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        {open ? '추천 점수 접기' : '왜 이 점수인가요?'}
      </button>
      {open && <ScoreBreakdown breakdown={breakdown} weights={weights} />}

      <div className="rec-actions">
        <button className="btn ghost" onClick={onReject}>별로예요</button>
        <button className="btn primary" onClick={onSelect}>이걸로 할게요</button>
      </div>
    </article>
  );
}
