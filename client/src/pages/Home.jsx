import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../AppContext.jsx';
import { api } from '../api.js';
import { Chips, Field, won } from '../components/ui.jsx';
import RecommendationCard from '../components/RecommendationCard.jsx';
import RejectSheet from '../components/RejectSheet.jsx';

const STATE_KEY = 'lunchfit.home';
const EMPTY_SESSION = { rejectedMenuIds: [], rejectReasons: [] };

/** 상세 화면에서 돌아와도 추천 결과가 유지되도록 sessionStorage 에 보관 */
function loadState() {
  try { return JSON.parse(sessionStorage.getItem(STATE_KEY)) ?? {}; } catch { return {}; }
}

export default function Home() {
  const { user, meta } = useApp();
  const navigate = useNavigate();
  const saved = loadState();

  const [cond, setCond] = useState(saved.cond ?? {
    area: user.profile.defaultArea,
    budget: user.profile.defaultBudget,
    availableTime: 40,
    condition: 'normal',
  });
  const [result, setResult] = useState(saved.result ?? null);
  const [session, setSession] = useState(saved.session ?? EMPTY_SESSION);
  const [editing, setEditing] = useState(!saved.result);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [rejectTarget, setRejectTarget] = useState(null);

  useEffect(() => {
    sessionStorage.setItem(STATE_KEY, JSON.stringify({ cond, result, session }));
  }, [cond, result, session]);

  const set = (key) => (value) => setCond((c) => ({ ...c, [key]: value }));

  const run = async (nextSession) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.recommend({ userId: user.id, ...cond, budget: Number(cond.budget), session: nextSession });
      setSession(nextSession);
      setResult(res);
      setEditing(false);
    } catch (e) {
      setError(e.details?.join(' ') || e.message);
    } finally {
      setLoading(false);
    }
  };

  const onReject = async (item, reason) => {
    setRejectTarget(null);
    api.feedback(result.id, { action: 'reject', menuId: item.menu.id, reason }).catch(() => {});
    await run({
      rejectedMenuIds: [...session.rejectedMenuIds, item.menu.id],
      rejectReasons: [...session.rejectReasons, reason],
    });
  };

  const onMore = async () => {
    api.feedback(result.id, { action: 'more' }).catch(() => {});
    await run({ ...session, rejectedMenuIds: [...session.rejectedMenuIds, ...result.items.map((i) => i.menu.id)] });
  };

  const onSelect = (item) => {
    api.feedback(result.id, { action: 'select', menuId: item.menu.id }).catch(() => {});
    navigate(`/restaurants/${item.restaurant.id}?menu=${item.menu.id}&rec=${result.id}`);
  };

  const conditionLabel = meta.conditions.find((c) => c.value === cond.condition)?.label;
  const name = user.profile.nickname ? `${user.profile.nickname}님, ` : '';

  return (
    <div>
      <header className="page-head">
        <p className="brand">LunchFit</p>
        <h1>{name}오늘 점심은<br />무엇을 먹을까요?</h1>
      </header>

      {editing ? (
        <section className="card stack">
          <Field label="어디서 먹나요">
            <Chips options={meta.areas} value={cond.area} onChange={set('area')} ariaLabel="지역" />
          </Field>
          <div className="row-2">
            <Field label="오늘 예산">
              <div className="input-suffix">
                <input type="number" inputMode="numeric" min={3000} max={50000} step={500}
                  value={cond.budget} onChange={(e) => set('budget')(e.target.value)} />
                <span>원</span>
              </div>
            </Field>
            <Field label="식사 가능 시간">
              <div className="input-suffix">
                <input type="number" inputMode="numeric" min={10} max={120} step={5}
                  value={cond.availableTime} onChange={(e) => set('availableTime')(Number(e.target.value))} />
                <span>분</span>
              </div>
            </Field>
          </div>
          <Field label="오늘 컨디션">
            <Chips options={meta.conditions} value={cond.condition} onChange={set('condition')} ariaLabel="오늘 컨디션" />
          </Field>
          {error && <p className="error-text">{error}</p>}
          <button className="btn primary block" disabled={loading} onClick={() => run(EMPTY_SESSION)}>
            {loading ? '고르는 중…' : '오늘의 점심 추천받기'}
          </button>
        </section>
      ) : (
        <section className="summary">
          <span>📍 {cond.area}</span>
          <span>💰 {won(cond.budget)}</span>
          <span>⏰ {cond.availableTime}분</span>
          <span>🙂 {conditionLabel}</span>
          <button className="link" onClick={() => setEditing(true)}>조건 변경</button>
        </section>
      )}

      {result && !editing && (
        <section className="results" aria-busy={loading}>
          <h2 className="section-title">오늘의 추천 메뉴</h2>

          {result.items.length === 0 && (
            <div className="card empty">
              <p>조건에 맞는 메뉴를 찾지 못했어요.</p>
              {result.hints.map((h) => <p key={h} className="muted">{h}</p>)}
              <button className="btn" onClick={() => setEditing(true)}>조건 바꾸기</button>
            </div>
          )}

          {result.items.map((item) => (
            <RecommendationCard
              key={item.menu.id}
              item={item}
              weights={result.weights}
              onSelect={() => onSelect(item)}
              onReject={() => setRejectTarget(item)}
            />
          ))}

          {result.items.length > 0 && result.items.length < 3 && result.hints.map((h) => (
            <p key={h} className="muted small">{h}</p>
          ))}

          {result.items.length > 0 && (
            <button className="btn ghost block" disabled={loading} onClick={onMore}>
              {loading ? '다시 고르는 중…' : '다른 메뉴 추천받기'}
            </button>
          )}
          {error && <p className="error-text">{error}</p>}
        </section>
      )}

      {rejectTarget && (
        <RejectSheet
          item={rejectTarget}
          reasons={meta.rejectReasons}
          onPick={(reason) => onReject(rejectTarget, reason)}
          onClose={() => setRejectTarget(null)}
        />
      )}
    </div>
  );
}
