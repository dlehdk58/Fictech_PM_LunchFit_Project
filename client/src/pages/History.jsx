import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../AppContext.jsx';
import { api } from '../api.js';
import { won } from '../components/ui.jsx';

const fmtDate = (iso) =>
  new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', weekday: 'short', timeZone: 'Asia/Seoul' }).format(new Date(iso));

function Stars({ value, onChange }) {
  return (
    <div className="stars" role="radiogroup" aria-label="만족도">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n}점`}
          className={n <= (value ?? 0) ? 'on' : ''} onClick={() => onChange(n)}>★</button>
      ))}
    </div>
  );
}

export default function History() {
  const { user, refreshUser } = useApp();
  const [meals, setMeals] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.meals(user.id).then(setMeals).catch((e) => setError(e.message));
  }, [user.id]);

  const rate = async (meal, n) => {
    const updated = await api.rateMeal(meal.id, n);
    setMeals((list) => list.map((m) => (m.id === meal.id ? updated : m)));
    refreshUser();
  };

  if (error) return <p className="error-text center">{error}</p>;
  if (!meals) return <p className="muted center">불러오는 중…</p>;

  const weekAgo = Date.now() - 7 * 864e5;
  const week = meals.filter((m) => Date.parse(m.createdAt) >= weekAgo);
  const kcals = week.map((m) => m.kcal).filter((k) => k != null);
  const avgKcal = kcals.length ? Math.round(kcals.reduce((a, b) => a + b, 0) / kcals.length) : null;
  const avgPrice = week.length ? Math.round(week.reduce((a, m) => a + m.price, 0) / week.length / 100) * 100 : null;

  return (
    <div>
      <header className="page-head">
        <h1>식사 기록</h1>
        <p className="muted">만족도를 남기면 다음 추천이 더 정확해져요.</p>
      </header>

      <section className="stats">
        <div><span>{week.length}</span><small>최근 7일 기록</small></div>
        <div><span>{avgPrice ? won(avgPrice) : '-'}</span><small>평균 식비</small></div>
        <div><span>{avgKcal ?? '-'}{avgKcal && <small>kcal</small>}</span><small>평균 열량<br />(정보 있는 메뉴)</small></div>
      </section>

      {meals.length === 0 ? (
        <div className="card empty">
          <p>아직 기록이 없어요.</p>
          <Link to="/" className="btn primary">오늘의 점심 추천받기</Link>
        </div>
      ) : (
        <ul className="stack list-reset">
          {meals.map((m) => (
            <li key={m.id} className="card meal">
              <div>
                <p className="small muted">{fmtDate(m.createdAt)}</p>
                <h3>{m.menuName}</h3>
                <p className="small muted">{m.restaurantName} · {won(m.price)}{m.kcal ? ` · ${m.kcal}kcal` : ''}</p>
              </div>
              <Stars value={m.satisfaction} onChange={(n) => rate(m, n)} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
